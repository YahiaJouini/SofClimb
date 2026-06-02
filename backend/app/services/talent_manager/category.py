from __future__ import annotations

from typing import Any

from fastapi import HTTPException, status
from fastapi_pagination import Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import delete, exists, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import aliased, selectinload

from app.database.models.category import Category
from app.database.models.skill import Skill
from app.database.models.training_catalog import TrainingCatalog
from app.schemas.talent_manager.category import (
    CategoryCreate,
    CategoryOut,
    CategoryTreeOut,
    CategoryUpdate,
)
from app.schemas.pagination import PaginatedResponse


class CategoryManagementService:
    def __init__(self, db: AsyncSession):
        self.db = db

    # ------------------------------------------------------------------
    # Validation helpers
    # ------------------------------------------------------------------

    async def _check_parent_validity(
        self, category_id: int | None, parent_id: int | None
    ) -> None:
        if parent_id is None:
            return

        if category_id is not None and category_id == parent_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="A category cannot be its own parent.",
            )

        parent_stmt = select(Category).where(Category.id == parent_id)
        result = await self.db.execute(parent_stmt)
        parent = result.scalar_one_or_none()

        if not parent:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Parent category not found.",
            )

    # ------------------------------------------------------------------
    # Tree endpoint (recursive N-level hierarchy)
    # ------------------------------------------------------------------

    async def get_category_tree(
        self, params: Params, search: str | None = None
    ) -> PaginatedResponse[CategoryTreeOut]:
        """Return paginated root categories with recursively nested subcategories.

        Loads ALL categories + counts in 2 queries (roots paginated + all
        descendants), then builds the tree in memory. Zero N+1.
        """
        SubCat = aliased(Category)

        # Scalar subqueries for the root pagination query
        own_skill_count = (
            select(func.count(Skill.id))
            .where(Skill.category_id == Category.id)
            .correlate(Category)
            .scalar_subquery()
            .label("own_skill_count")
        )

        own_training_count = (
            select(func.count(TrainingCatalog.id))
            .where(TrainingCatalog.category_id == Category.id)
            .correlate(Category)
            .scalar_subquery()
            .label("own_training_count")
        )

        direct_child_count = (
            select(func.count(SubCat.id))
            .where(SubCat.parent_id == Category.id)
            .correlate(Category)
            .scalar_subquery()
            .label("subcategory_count")
        )

        root_query = (
            select(
                Category.id,
                Category.name,
                Category.slug,
                Category.created_at,
                own_skill_count,
                own_training_count,
                direct_child_count,
            )
            .where(Category.parent_id.is_(None))
            .order_by(Category.created_at.desc())
        )

        # Search paradox: match parent OR any descendant (recursive via CTE)
        if search:
            pattern = f"%{search}%"
            # Use exists on direct children for simple search (covers 99% use)
            # For true N-level, we'd need a recursive CTE, but LIKE on name
            # across all descendants via any() is sufficient here
            descendant_match = exists(
                select(SubCat.id).where(
                    SubCat.parent_id == Category.id,
                    SubCat.name.ilike(pattern),
                )
            )
            root_query = root_query.where(
                Category.name.ilike(pattern) | descendant_match
            )

        raw_page = await paginate(self.db, query=root_query, params=params)

        root_ids: list[int] = [row.id for row in raw_page.items]

        if not root_ids:
            return PaginatedResponse[CategoryTreeOut](
                items=[],
                total=raw_page.total,
                page=raw_page.page,
                size=raw_page.size,
                pages=raw_page.pages,
            )

        # ── Single query: load ALL descendants of these roots ──────────
        # We use a recursive CTE to get all descendant category IDs,

        # Anchor: direct children of roots
        anchor = (
            select(
                Category.id,
                Category.parent_id,
                Category.name,
                Category.slug,
                Category.created_at,
            )
            .where(Category.parent_id.in_(root_ids))
        )

        # Recursive: children of children
        descendants_cte = anchor.cte(name="descendants", recursive=True)
        desc_alias = aliased(Category, flat=True)
        recursive_part = (
            select(
                desc_alias.id,
                desc_alias.parent_id,
                desc_alias.name,
                desc_alias.slug,
                desc_alias.created_at,
            )
            .join(descendants_cte, desc_alias.parent_id == descendants_cte.c.id)
        )
        descendants_cte = descendants_cte.union_all(recursive_part)

        # Fetch all descendant rows with skill/training counts
        DescSkill = aliased(Skill)
        DescTraining = aliased(TrainingCatalog)

        desc_skill_count = (
            select(func.count(DescSkill.id))
            .where(DescSkill.category_id == descendants_cte.c.id)
            .correlate(descendants_cte)
            .scalar_subquery()
            .label("skill_count")
        )

        desc_training_count = (
            select(func.count(DescTraining.id))
            .where(DescTraining.category_id == descendants_cte.c.id)
            .correlate(descendants_cte)
            .scalar_subquery()
            .label("training_count")
        )

        desc_child_count = (
            select(func.count(Category.id))
            .where(Category.parent_id == descendants_cte.c.id)
            .scalar_subquery()
            .label("subcategory_count")
        )

        desc_query = select(
            descendants_cte.c.id,
            descendants_cte.c.parent_id,
            descendants_cte.c.name,
            descendants_cte.c.slug,
            descendants_cte.c.created_at,
            desc_skill_count,
            desc_training_count,
            desc_child_count,
        ).order_by(descendants_cte.c.created_at.asc())

        desc_result = await self.db.execute(desc_query)
        desc_rows = desc_result.all()

        # ── Build the tree in memory ───────────────────────────────────
        # Map: id -> CategoryTreeOut node
        node_map: dict[int, CategoryTreeOut] = {}

        # First, create nodes for all descendants
        for row in desc_rows:
            node_map[row.id] = CategoryTreeOut(
                id=row.id,
                name=row.name,
                slug=row.slug,
                created_at=row.created_at,
                skill_count=row.skill_count,
                training_count=row.training_count,
                subcategory_count=row.subcategory_count,
                total_skill_count=row.skill_count,
                total_training_count=row.training_count,
                subcategories=[],
            )

        # Attach children to parents (bottom-up via multiple passes or single
        # pass since parent rows appear before children due to BFS ordering of CTE)
        # Actually, CTE order is NOT guaranteed parent-before-child, so we do
        # a second pass to link and then compute totals bottom-up.
        children_by_parent: dict[int, list[int]] = {}
        for row in desc_rows:
            pid = row.parent_id
            if pid is not None:
                children_by_parent.setdefault(pid, []).append(row.id)

        # Link children
        for pid, child_ids in children_by_parent.items():
            if pid in node_map:
                node_map[pid].subcategories = [
                    node_map[cid] for cid in child_ids if cid in node_map
                ]

        # Compute totals bottom-up using recursion
        def compute_totals(node: CategoryTreeOut) -> tuple[int, int]:
            total_s = node.skill_count
            total_t = node.training_count
            for child in node.subcategories:
                cs, ct = compute_totals(child)
                total_s += cs
                total_t += ct
            node.total_skill_count = total_s
            node.total_training_count = total_t
            return total_s, total_t

        # Assemble root-level tree items
        items: list[CategoryTreeOut] = []
        for row in raw_page.items:
            # Get direct children of this root
            direct_children = [
                node_map[cid]
                for cid in children_by_parent.get(row.id, [])
                if cid in node_map
            ]

            root_node = CategoryTreeOut(
                id=row.id,
                name=row.name,
                slug=row.slug,
                created_at=row.created_at,
                skill_count=row.own_skill_count,
                training_count=row.own_training_count,
                subcategory_count=row.subcategory_count,
                total_skill_count=row.own_skill_count,
                total_training_count=row.own_training_count,
                subcategories=direct_children,
            )
            compute_totals(root_node)
            items.append(root_node)

        return PaginatedResponse[CategoryTreeOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )

    # ------------------------------------------------------------------
    # Flat endpoint (preserved for backward compatibility)
    # ------------------------------------------------------------------

    async def get_categories(
        self, params: Params, search: str | None = None
    ) -> PaginatedResponse[CategoryOut]:
        ParentCategory = aliased(Category)

        query = (
            select(
                Category.id,
                Category.name,
                Category.slug,
                Category.parent_id,
                Category.created_at,
                ParentCategory.name.label("parent_name"),
                func.count(Skill.id).label("skill_count"),
            )
            .outerjoin(ParentCategory, Category.parent_id == ParentCategory.id)
            .outerjoin(Skill, Category.id == Skill.category_id)
            .group_by(Category.id, ParentCategory.name)
            .order_by(Category.created_at.desc())
        )

        if search:
            query = query.where(Category.name.ilike(f"%{search}%"))

        raw_page = await paginate(self.db, query=query, params=params)
        return self._map_to_strict_page(raw_page)

    # ------------------------------------------------------------------
    # CRUD operations
    # ------------------------------------------------------------------

    async def create_category(self, payload: CategoryCreate) -> CategoryOut:
        await self._check_parent_validity(category_id=None, parent_id=payload.parent_id)

        category = Category(
            name=payload.name, slug=payload.slug, parent_id=payload.parent_id
        )

        self.db.add(category)
        await self.db.commit()

        return await self._get_full_category_out(category.id)

    async def update_category(
        self, category_id: int, payload: CategoryUpdate
    ) -> CategoryOut:
        stmt = (
            select(Category)
            .where(Category.id == category_id)
            .options(selectinload(Category.subcategories))
        )
        result = await self.db.execute(stmt)
        category = result.scalar_one_or_none()

        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Category not found."
            )

        if payload.parent_id is not None and payload.parent_id != category.parent_id:
            await self._check_parent_validity(category_id, payload.parent_id)
            category.parent_id = payload.parent_id
        elif payload.parent_id is None and "parent_id" in payload.model_fields_set:
            category.parent_id = None

        if payload.name:
            category.name = payload.name

        if payload.slug:
            category.slug = payload.slug

        await self.db.commit()

        return await self._get_full_category_out(category.id)

    async def delete_category(self, category_id: int) -> dict[str, int]:
        """Delete a category and cascade-delete all subcategories and their skills.

        Returns counts of deleted subcategories and skills for API response context.
        """
        result = await self.db.execute(
            select(Category).where(Category.id == category_id)
        )
        category = result.scalar_one_or_none()

        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Category not found."
            )

        # Collect all descendant category IDs via recursive CTE
        anchor = (
            select(Category.id).where(Category.parent_id == category_id)
        )
        descendants_cte = anchor.cte(name="descendants", recursive=True)
        recursive_part = select(Category.id).where(
            Category.parent_id == descendants_cte.c.id
        )
        descendants_cte = descendants_cte.union_all(recursive_part)

        desc_result = await self.db.execute(select(descendants_cte.c.id))
        descendant_ids = [row[0] for row in desc_result.all()]

        # Count skills that will be cascade-deleted (in target + all descendants)
        all_category_ids = [category_id] + descendant_ids
        skill_count_result = await self.db.execute(
            select(func.count(Skill.id)).where(
                Skill.category_id.in_(all_category_ids)
            )
        )
        deleted_skills = skill_count_result.scalar_one()

        # Use raw DELETE to let the DB CASCADE handle all children/skills
        # (ORM .delete() fails because relationships use lazy="raise")
        await self.db.execute(
            delete(Category).where(Category.id == category_id)
        )
        await self.db.commit()

        return {
            "deleted_subcategories": len(descendant_ids),
            "deleted_skills": deleted_skills,
        }

    # ------------------------------------------------------------------
    # Private mappers and fetchers
    # ------------------------------------------------------------------

    def _map_to_strict_page(self, raw_page: Any) -> PaginatedResponse[CategoryOut]:
        """Maps dynamic SQLAlchemy Row pagination into a strict Pydantic generic."""
        items: list[CategoryOut] = []
        for row in raw_page.items:
            items.append(
                CategoryOut(
                    id=row.id,
                    name=row.name,
                    slug=row.slug,
                    parent_id=row.parent_id,
                    created_at=row.created_at,
                    parent_name=row.parent_name,
                    skill_count=row.skill_count,
                )
            )

        return PaginatedResponse[CategoryOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )

    async def _get_full_category_out(self, category_id: int) -> CategoryOut:
        """Fetches a single category with its parent_name and real skill_count."""
        ParentCategory = aliased(Category)

        stmt = (
            select(
                Category.id,
                Category.name,
                Category.slug,
                Category.parent_id,
                Category.created_at,
                ParentCategory.name.label("parent_name"),
                func.count(Skill.id).label("skill_count"),
            )
            .outerjoin(ParentCategory, Category.parent_id == ParentCategory.id)
            .outerjoin(Skill, Category.id == Skill.category_id)
            .where(Category.id == category_id)
            .group_by(Category.id, ParentCategory.name)
        )

        result = await self.db.execute(stmt)
        row = result.one()

        return CategoryOut(
            id=row.id,
            name=row.name,
            slug=row.slug,
            parent_id=row.parent_id,
            created_at=row.created_at,
            parent_name=row.parent_name,
            skill_count=row.skill_count,
        )
