# Project: Sofclimb (PFE @ Sofrecom Tunisia / Orange Group)
Internal talent-mobility and career evolution platform. A closed-loop system designed to align employee aspirations with company needs through rigorous skill-gap analysis and automated staffing.

## ⚠️ MANDATORY DISCOVERY PROTOCOLS (NO SCANNING)
To eliminate token waste and prevent context hallucination, you MUST prioritize these manifests over recursive file searches. Blind `grep`ping or `find`ing is forbidden unless the spec is demonstrably incomplete.
1. **API Logic:** Analyze `API_SPEC.md` for all API definitions, endpoints, request/response schemas, and status codes. Do not scan `routes/` or `main.py` to guess routing logic.
2. **Database & Relationships:** Analyze `SCHEMA.md` for all SQLAlchemy models, table relationships (1:N, M:N), and cascade constraints. Before proposing or modifying a model, verify its architectural fit to avoid redundancy and data normalization violations.
3. **Reusable Logic:** Refer to `COMPONENTS.md` before generating any new frontend UI elements. **The "Never Invent" protocol is absolute.**
4. **Never write alembic migrations** i will handle that myself

## 1. Hierarchy & Data Governance
- **Categories (Talent Manager):** Infrastructural taxonomy. High-level grouping for skills. Exclusively managed by Talent Manager (creation, edits, and AI-assisted expansion). System Admin does not govern this business logic.
- **Skills (Talent Manager):** Operational canonical list. **ZERO TOLERANCE** for free-text skills or user-generated duplicates. All skill tracking must map to this master list. AI-extracted skills from Collaborator CVs are either mapped to existing entries or placed in a queue for Talent Manager approval.
- **Profiles (COLLABORATOR):** Individual state management. Handles visibility toggles (Public/Private) and proficiency mapping of the canonical skills.
- **Core Logic:** System architecture revolves around calculating the **"delta" (gap)** between current Profiles and target Job Positions/Project Needs. AI pipelines must optimize around this gap analysis for training recommendations, staffing matches, and promotion viability.

## 2. Platform Roles & Business Context
- **Role 1: Collaborator:** The talent supply. Strictly bound to **one official job position** and can be assigned to **multiple projects simultaneously** within their weekly capacity (40h default). They manage their state via manual selection or AI CV parsing. They act on AI recommendations to apply for projects that fit their skill delta. 
- **Role 2: Talent Manager:** The business and taxonomy authority. Consolidates staffing and resource management. They govern the canonical data (Categories/Skills), define Project Needs (required skills/headcount/duration), and use AI to evaluate matches. They are the gatekeepers for approving/rejecting project applications and integrating new AI-suggested skills into the master list.
- **Role 3: System Admin:** The infrastructure owner. Strictly focused on system maintenance, AI configuration, and governance. Responsible for batch user provisioning (CSV imports) or manual creation (assigning base role, department, and job position). Manages data privacy boundaries and audit logging.

## 3. Tech Stack (STRICT)
- **Backend:** Python (FastAPI, SQLAlchemy 2.0+, Pydantic v2, PostgreSQL).
- **Frontend:** React 19, TanStack Router (Client-side), TanStack Query (Strict TypeScript, Vite, Bun runtime).

## 4. Frontend & UI/UX Standards
1. **Style Tokenization:** **FORBIDDEN** to hardcode colors, backgrounds, or spacing. Use CSS variables or predefined theme tokens exclusively. Magic numbers and hardcoded hex codes are immediate failures.
2. **Design Integrity:** Professional, corporate-grade UI. No generic or "vibe-coded" AI styles. Must align with Orange Group visual standards.
3. **Visual Consistency:** Strict grid system for all padding, margins, and layout spacing. Pixel-perfect alignment is non-negotiable.
4. **State Management:** Choose the most pragmatic tool for the scope: Max 3-level prop drilling, React Context for theme/auth, or Zustand for complex global state.
5. **Data Fetching:** Use TanStack Query hooks. Enforce aggressive stale-time and strict cache-key management to prevent network waterfalling.

## 5. Backend & Architectural Standards
1. **Strict Decoupling:** Infrastructure layer (SQLAlchemy models) must remain entirely isolated from the API layer (Pydantic schemas). **Never leak DB model instances to the frontend.**
2. **Type Safety:** The use of `any` or untyped dictionaries is a failure. Use strict TS generics on the frontend and Pydantic strict mode on the backend.
3. **Performance:** Proactively optimize DB interactions. Use `selectinload` or `joinedload` to prevent N+1 query issues. If a query requires complex filtering across relationships, optimize the join strategy immediately.
4. **Domain-Driven Design:** Organize logic by domain (e.g., `skills/`, `projects/`, `users/`). Keep routers extremely thin; push all business logic down to dedicated service layers.

## 6. Final Quality Gate (The PFE Defense Check)
Every output must be **objective, smart, and contextually bound** to the project's core mission.
- If a generated solution does not directly serve the goal of "Automated Staffing and Internal Mobility," discard it.
- If the code cannot be justified in a rigorous technical graduation defense at Sofrecom (evaluating maintainability, modularity, and memory efficiency), it is not production-ready.
- **Total elimination of magic numbers, magic strings, and redundant logic is required.**
