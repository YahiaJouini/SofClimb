from datetime import date, datetime
from enum import Enum

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    Enum as SqlEnum,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from db.connection import Base


# -----------------
# MIXINS
# -----------------

class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )


# -----------------
# ENUMS
# -----------------

class ProjectStatus(str, Enum):
    planned = "planned"
    active = "active"
    completed = "completed"
    archived = "archived"


class SkillApprovalStatus(str, Enum):
    approved = "approved"
    pending = "pending"
    rejected = "rejected"


class TrainingStatus(str, Enum):
    not_started = "not_started"
    in_progress = "in_progress"
    completed = "completed"
    dropped = "dropped"


# -----------------
# AUTH / USERS
# -----------------

class User(TimestampMixin, Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # add password_hash if you are doing local auth
    # password_hash: Mapped[str] = mapped_column(String(255), nullable=False)

    employee_profile: Mapped["EmployeeProfile | None"] = relationship(
        "EmployeeProfile",
        back_populates="user",
        uselist=False,
    )

    user_roles: Mapped[list["UserRole"]] = relationship(
        "UserRole",
        back_populates="user",
        cascade="all, delete-orphan",
    )


class Role(TimestampMixin, Base):
    __tablename__ = "roles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    description: Mapped[str | None] = mapped_column(String(255), nullable=True)

    user_roles: Mapped[list["UserRole"]] = relationship(
        "UserRole",
        back_populates="role",
        cascade="all, delete-orphan",
    )


class UserRole(Base):
    __tablename__ = "user_roles"
    __table_args__ = (
        UniqueConstraint("user_id", "role_id", name="uq_user_roles_user_role"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    role_id: Mapped[int] = mapped_column(ForeignKey("roles.id", ondelete="CASCADE"), nullable=False)

    user: Mapped["User"] = relationship("User", back_populates="user_roles")
    role: Mapped["Role"] = relationship("Role", back_populates="user_roles")


# -----------------
# HR CORE
# -----------------

class Department(TimestampMixin, Base):
    __tablename__ = "departments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    code: Mapped[str] = mapped_column(String(20), unique=True, nullable=False)
    description: Mapped[str | None] = mapped_column(String(255), nullable=True)

    employees: Mapped[list["EmployeeProfile"]] = relationship(
        "EmployeeProfile",
        back_populates="department",
    )

    projects: Mapped[list["Project"]] = relationship(
        "Project",
        back_populates="department",
    )


class Position(TimestampMixin, Base):
    __tablename__ = "positions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    description: Mapped[str | None] = mapped_column(String(255), nullable=True)

    employees: Mapped[list["EmployeeProfile"]] = relationship(
        "EmployeeProfile",
        back_populates="position",
    )


class EmployeeProfile(TimestampMixin, Base):
    __tablename__ = "employee_profiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)

    employee_code: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)

    department_id: Mapped[int] = mapped_column(ForeignKey("departments.id"), nullable=False)
    position_id: Mapped[int] = mapped_column(ForeignKey("positions.id"), nullable=False)

    manager_id: Mapped[int | None] = mapped_column(ForeignKey("employee_profiles.id"), nullable=True)

    hire_date: Mapped[date | None] = mapped_column(Date, nullable=True)

    user: Mapped["User"] = relationship("User", back_populates="employee_profile")
    department: Mapped["Department"] = relationship("Department", back_populates="employees")
    position: Mapped["Position"] = relationship("Position", back_populates="employees")

    manager: Mapped["EmployeeProfile | None"] = relationship(
        "EmployeeProfile",
        remote_side=[id],
        back_populates="direct_reports",
    )
    direct_reports: Mapped[list["EmployeeProfile"]] = relationship(
        "EmployeeProfile",
        back_populates="manager",
    )

    skills: Mapped[list["EmployeeSkill"]] = relationship(
        "EmployeeSkill",
        back_populates="employee",
        cascade="all, delete-orphan",
    )

    project_assignments: Mapped[list["ProjectAssignment"]] = relationship(
        "ProjectAssignment",
        back_populates="employee",
        cascade="all, delete-orphan",
    )

    training_enrollments: Mapped[list["EmployeeTraining"]] = relationship(
        "EmployeeTraining",
        back_populates="employee",
        cascade="all, delete-orphan",
    )

    managed_projects: Mapped[list["Project"]] = relationship(
        "Project",
        back_populates="manager",
        foreign_keys="Project.manager_id",
    )


# -----------------
# SKILLS
# -----------------

class Skill(TimestampMixin, Base):
    __tablename__ = "skills"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(120), unique=True, nullable=False)
    category: Mapped[str | None] = mapped_column(String(80), nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    # useful for skills extracted by AI from CVs that are not yet manually validated
    is_system_defined: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    approval_status: Mapped[SkillApprovalStatus] = mapped_column(
        SqlEnum(SkillApprovalStatus, name="skill_approval_status"),
        default=SkillApprovalStatus.approved,
        nullable=False,
    )

    employee_links: Mapped[list["EmployeeSkill"]] = relationship(
        "EmployeeSkill",
        back_populates="skill",
        cascade="all, delete-orphan",
    )

    training_links: Mapped[list["TrainingSkill"]] = relationship(
        "TrainingSkill",
        back_populates="skill",
        cascade="all, delete-orphan",
    )


class EmployeeSkill(TimestampMixin, Base):
    __tablename__ = "employee_skills"
    __table_args__ = (
        UniqueConstraint("employee_id", "skill_id", name="uq_employee_skills_employee_skill"),
        CheckConstraint("proficiency_level >= 1 AND proficiency_level <= 5", name="ck_employee_skills_proficiency_level"),
        CheckConstraint("years_of_experience >= 0", name="ck_employee_skills_years_of_experience"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    employee_id: Mapped[int] = mapped_column(ForeignKey("employee_profiles.id", ondelete="CASCADE"), nullable=False)
    skill_id: Mapped[int] = mapped_column(ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)

    proficiency_level: Mapped[int] = mapped_column(Integer, nullable=False)  # 1..5
    years_of_experience: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    employee: Mapped["EmployeeProfile"] = relationship("EmployeeProfile", back_populates="skills")
    skill: Mapped["Skill"] = relationship("Skill", back_populates="employee_links")


# -----------------
# PROJECTS
# -----------------

class Project(TimestampMixin, Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    department_id: Mapped[int | None] = mapped_column(ForeignKey("departments.id"), nullable=True)

    # one project has one manager
    manager_id: Mapped[int] = mapped_column(ForeignKey("employee_profiles.id"), nullable=False)

    status: Mapped[ProjectStatus] = mapped_column(
        SqlEnum(ProjectStatus, name="project_status"),
        default=ProjectStatus.planned,
        nullable=False,
    )

    start_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    end_date: Mapped[date | None] = mapped_column(Date, nullable=True)

    department: Mapped["Department | None"] = relationship("Department", back_populates="projects")

    manager: Mapped["EmployeeProfile"] = relationship(
        "EmployeeProfile",
        back_populates="managed_projects",
        foreign_keys=[manager_id],
    )

    assignments: Mapped[list["ProjectAssignment"]] = relationship(
        "ProjectAssignment",
        back_populates="project",
        cascade="all, delete-orphan",
    )


class ProjectAssignment(TimestampMixin, Base):
    __tablename__ = "project_assignments"
    __table_args__ = (
        UniqueConstraint("project_id", "employee_id", name="uq_project_assignments_project_employee"),
        CheckConstraint("allocation_percent >= 1 AND allocation_percent <= 100", name="ck_project_assignments_allocation_percent"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    employee_id: Mapped[int] = mapped_column(ForeignKey("employee_profiles.id", ondelete="CASCADE"), nullable=False)

    allocation_percent: Mapped[int] = mapped_column(Integer, default=100, nullable=False)
    assignment_role: Mapped[str | None] = mapped_column(String(100), nullable=True)

    project: Mapped["Project"] = relationship("Project", back_populates="assignments")
    employee: Mapped["EmployeeProfile"] = relationship("EmployeeProfile", back_populates="project_assignments")


# -----------------
# TRAININGS
# -----------------

class Training(TimestampMixin, Base):
    __tablename__ = "trainings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(150), nullable=False)
    provider: Mapped[str | None] = mapped_column(String(100), nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    duration_hours: Mapped[int | None] = mapped_column(Integer, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    skill_links: Mapped[list["TrainingSkill"]] = relationship(
        "TrainingSkill",
        back_populates="training",
        cascade="all, delete-orphan",
    )

    enrollments: Mapped[list["EmployeeTraining"]] = relationship(
        "EmployeeTraining",
        back_populates="training",
        cascade="all, delete-orphan",
    )


class TrainingSkill(Base):
    __tablename__ = "training_skills"
    __table_args__ = (
        UniqueConstraint("training_id", "skill_id", name="uq_training_skills_training_skill"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    training_id: Mapped[int] = mapped_column(ForeignKey("trainings.id", ondelete="CASCADE"), nullable=False)
    skill_id: Mapped[int] = mapped_column(ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)

    training: Mapped["Training"] = relationship("Training", back_populates="skill_links")
    skill: Mapped["Skill"] = relationship("Skill", back_populates="training_links")


class EmployeeTraining(TimestampMixin, Base):
    __tablename__ = "employee_trainings"
    __table_args__ = (
        UniqueConstraint("employee_id", "training_id", name="uq_employee_trainings_employee_training"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    employee_id: Mapped[int] = mapped_column(ForeignKey("employee_profiles.id", ondelete="CASCADE"), nullable=False)
    training_id: Mapped[int] = mapped_column(ForeignKey("trainings.id", ondelete="CASCADE"), nullable=False)

    status: Mapped[TrainingStatus] = mapped_column(
        SqlEnum(TrainingStatus, name="training_status"),
        default=TrainingStatus.not_started,
        nullable=False,
    )

    enrolled_at: Mapped[date | None] = mapped_column(Date, nullable=True)
    completed_at: Mapped[date | None] = mapped_column(Date, nullable=True)
    score: Mapped[int | None] = mapped_column(Integer, nullable=True)

    employee: Mapped["EmployeeProfile"] = relationship("EmployeeProfile", back_populates="training_enrollments")
    training: Mapped["Training"] = relationship("Training", back_populates="enrollments")