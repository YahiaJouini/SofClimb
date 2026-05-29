# Sofclimb Database Schema

> **System Note:** This is the canonical source of truth for the database architecture.

## attachments

| Column                 | Type                 | Nullable | PK    | FK                      |
| ---------------------- | -------------------- | -------- | ----- | ----------------------- |
| id                     | UUID                 | False    | True  |                         |
| type                   | Enum(AttachmentType) | False    | False |                         |
| url                    | VARCHAR(500)         | False    | False |                         |
| title                  | VARCHAR(255)         | True     | False |                         |
| file_name              | VARCHAR(255)         | True     | False |                         |
| file_size              | INTEGER              | True     | False |                         |
| mime_type              | VARCHAR(100)         | True     | False |                         |
| education_id           | UUID                 | True     | False | educations.id           |
| certification_id       | UUID                 | True     | False | certifications.id       |
| experience_id          | UUID                 | True     | False | work_experiences.id     |
| training_enrollment_id | UUID                 | True     | False | training_enrollments.id |

## categories

| Column     | Type         | Nullable | PK    | FK            |
| ---------- | ------------ | -------- | ----- | ------------- |
| id         | INTEGER      | False    | True  |               |
| slug       | VARCHAR(255) | False    | False |               |
| name       | VARCHAR(255) | False    | False |               |
| parent_id  | INTEGER      | True     | False | categories.id |
| created_at | TIMESTAMP    | False    | False |               |

## certifications

| Column          | Type         | Nullable | PK    | FK               |
| --------------- | ------------ | -------- | ----- | ---------------- |
| id              | UUID         | False    | True  |                  |
| collaborator_id | UUID         | False    | False | collaborators.id |
| title           | VARCHAR(255) | False    | False |                  |
| issuer          | VARCHAR(255) | False    | False |                  |
| issue_date      | DATE         | False    | False |                  |
| expiration_date | DATE         | True     | False |                  |

## collaborator_positions

| Column          | Type    | Nullable | PK    | FK               |
| --------------- | ------- | -------- | ----- | ---------------- |
| id              | INTEGER | False    | True  |                  |
| collaborator_id | UUID    | False    | False | collaborators.id |
| position_id     | INTEGER | False    | False | positions.id     |
| start_date      | DATE    | False    | False |                  |
| end_date        | DATE    | True     | False |                  |

## collaborator_skills

| Column            | Type              | Nullable | PK    | FK               |
| ----------------- | ----------------- | -------- | ----- | ---------------- |
| id                | INTEGER           | False    | True  |                  |
| collaborator_id   | UUID              | False    | False | collaborators.id |
| skill_id          | INTEGER           | False    | False | skills.id        |
| proficiency_level | INTEGER           | False    | False |                  |
| origin            | Enum(SkillOrigin) | False    | False |                  |
| is_verified       | BOOLEAN           | False    | False |                  |
| created_at        | TIMESTAMP         | False    | False |                  |

## collaborators

| Column                | Type                 | Nullable | PK    | FK       |
| --------------------- | -------------------- | -------- | ----- | -------- |
| id                    | UUID                 | False    | True  | users.id |
| bio                   | TEXT                 | True     | False |          |
| years_of_experience   | INTEGER              | True     | False |          |
| cv_url                | TEXT                 | True     | False |          |
| mobility_status       | Enum(MobilityStatus) | True     | False |          |
| weekly_capacity_hours | INTEGER              | False    | False |          |

## contact_information

| Column          | Type         | Nullable | PK    | FK               |
| --------------- | ------------ | -------- | ----- | ---------------- |
| id              | UUID         | False    | True  |                  |
| collaborator_id | UUID         | False    | False | collaborators.id |
| phone_number    | VARCHAR(50)  | True     | False |                  |
| linkedin_url    | VARCHAR(255) | True     | False |                  |
| github_url      | VARCHAR(255) | True     | False |                  |
| street          | VARCHAR(255) | True     | False |                  |
| city            | VARCHAR(100) | True     | False |                  |
| country         | VARCHAR(100) | True     | False |                  |

## departments

| Column     | Type         | Nullable | PK    | FK  |
| ---------- | ------------ | -------- | ----- | --- |
| id         | INTEGER      | False    | True  |     |
| name       | VARCHAR(255) | False    | False |     |
| created_at | TIMESTAMP    | False    | False |     |

## educations

| Column          | Type         | Nullable | PK    | FK               |
| --------------- | ------------ | -------- | ----- | ---------------- |
| id              | UUID         | False    | True  |                  |
| collaborator_id | UUID         | False    | False | collaborators.id |
| degree          | VARCHAR(255) | False    | False |                  |
| institution     | VARCHAR(255) | False    | False |                  |
| start_date      | DATE         | False    | False |                  |
| end_date        | DATE         | True     | False |                  |
| is_current      | BOOLEAN      | False    | False |                  |
| description     | TEXT         | True     | False |                  |

## talent_managers

| Column | Type | Nullable | PK   | FK       |
| ------ | ---- | -------- | ---- | -------- |
| id     | UUID | False    | True | users.id |

## notifications

| Column        | Type                   | Nullable | PK    | FK       |
| ------------- | ---------------------- | -------- | ----- | -------- |
| id            | INTEGER                | False    | True  |          |
| user_id       | UUID                   | False    | False | users.id |
| title         | VARCHAR(255)           | False    | False |          |
| message       | VARCHAR(1000)          | False    | False |          |
| type          | Enum(NotificationType) | False    | False |          |
| is_read       | BOOLEAN                | False    | False |          |
| reference_url | VARCHAR(500)           | True     | False |          |
| created_at    | TIMESTAMP              | False    | False |          |

## otps

| Column     | Type         | Nullable | PK    | FK  |
| ---------- | ------------ | -------- | ----- | --- |
| id         | INTEGER      | False    | True  |     |
| email      | VARCHAR(255) | False    | False |     |
| code       | VARCHAR(6)   | False    | False |     |
| created_at | TIMESTAMP    | False    | False |     |

## positions

| Column      | Type         | Nullable | PK    | FK  |
| ----------- | ------------ | -------- | ----- | --- |
| id          | INTEGER      | False    | True  |     |
| title       | VARCHAR(255) | False    | False |     |
| description | TEXT         | True     | False |     |
| created_at  | TIMESTAMP    | False    | False |     |

## project_application_history

| Column         | Type                    | Nullable | PK    | FK                      |
| -------------- | ----------------------- | -------- | ----- | ----------------------- |
| id             | INTEGER                 | False    | True  |                         |
| application_id | INTEGER                 | False    | False | project_applications.id |
| changed_by_id  | UUID                    | True     | False | users.id                |
| changed_at     | TIMESTAMP               | False    | False |                         |
| old_status     | Enum(ApplicationStatus) | True     | False |                         |
| new_status     | Enum(ApplicationStatus) | False    | False |                         |

## project_applications

| Column           | Type                    | Nullable | PK    | FK               |
| ---------------- | ----------------------- | -------- | ----- | ---------------- |
| id               | INTEGER                 | False    | True  |                  |
| project_role_id  | INTEGER                 | False    | False | project_roles.id |
| collaborator_id  | UUID                    | False    | False | collaborators.id |
| status           | Enum(ApplicationStatus) | False    | False |                  |
| applied_at       | TIMESTAMP               | False    | False |                  |
| reviewed_at      | TIMESTAMP               | True     | False |                  |
| reviewed_by_id   | UUID                    | True     | False | users.id         |
| rejection_reason | TEXT                    | True     | False |                  |
| internal_notes   | TEXT                    | True     | False |                  |

## project_assignments

| Column          | Type      | Nullable | PK    | FK               |
| --------------- | --------- | -------- | ----- | ---------------- |
| id              | INTEGER   | False    | True  |                  |
| collaborator_id | UUID      | False    | False | collaborators.id |
| project_role_id | INTEGER   | False    | False | project_roles.id |
| assigned_at     | TIMESTAMP | False    | False |                  |
| end_date        | DATE      | True     | False |                  |
| assigned_by_id  | UUID      | True     | False | users.id         |

## project_need_skills

| Column          | Type    | Nullable | PK    | FK               |
| --------------- | ------- | -------- | ----- | ---------------- |
| id              | INTEGER | False    | True  |                  |
| project_role_id | INTEGER | False    | False | project_roles.id |
| skill_id        | INTEGER | False    | False | skills.id        |

## project_roles

| Column         | Type                    | Nullable | PK    | FK          |
| -------------- | ----------------------- | -------- | ----- | ----------- |
| id             | INTEGER                 | False    | True  |             |
| project_id     | UUID                    | False    | False | projects.id |
| title          | VARCHAR(255)            | False    | False |             |
| description    | TEXT                    | True     | False |             |
| status         | Enum(ProjectNeedStatus) | False    | False |             |
| is_published   | BOOLEAN                 | False    | False |             |
| hours_per_week | INTEGER                 | False    | False |             |
| headcount      | INTEGER                 | False    | False |             |
| start_date     | DATE                    | False    | False |             |
| end_date       | DATE                    | True     | False |             |
| created_at     | TIMESTAMP               | False    | False |             |

## projects

| Column        | Type                | Nullable | PK    | FK               |
| ------------- | ------------------- | -------- | ----- | ---------------- |
| id            | UUID                | False    | True  |                  |
| name          | VARCHAR(255)        | False    | False |                  |
| description   | TEXT                | True     | False |                  |
| start_date    | DATE                | False    | False |                  |
| end_date      | DATE                | True     | False |                  |
| status        | Enum(ProjectStatus) | False    | False |                  |
| lead_id       | UUID                | False    | False | collaborators.id |
| created_by_id | UUID                | False    | False | users.id         |
| created_at    | TIMESTAMP           | False    | False |                  |

## skill_requests

| Column           | Type                     | Nullable | PK    | FK               |
| ---------------- | ------------------------ | -------- | ----- | ---------------- |
| id               | INTEGER                  | False    | True  |                  |
| collaborator_id  | UUID                     | False    | False | collaborators.id |
| skill_name       | VARCHAR(255)             | False    | False |                  |
| status           | Enum(SkillRequestStatus) | False    | False |                  |
| reviewed_by_id   | UUID                     | True     | False | users.id         |
| created_at       | TIMESTAMP                | False    | False |                  |
| reviewed_at      | TIMESTAMP                | True     | False |                  |
| rejection_reason | TEXT                     | True     | False |                  |

## skills

| Column        | Type         | Nullable | PK    | FK            |
| ------------- | ------------ | -------- | ----- | ------------- |
| id            | INTEGER      | False    | True  |               |
| slug          | VARCHAR(255) | False    | False |               |
| name          | VARCHAR(255) | False    | False |               |
| created_by_id | UUID         | False    | False | users.id      |
| updated_by_id | UUID         | True     | False | users.id      |
| created_at    | TIMESTAMP    | False    | False |               |
| updated_at    | TIMESTAMP    | False    | False |               |
| category_id   | INTEGER      | False    | False | categories.id |

## training_catalog

| Column        | Type               | Nullable | PK    | FK            |
| ------------- | ------------------ | -------- | ----- | ------------- |
| id            | UUID               | False    | True  |               |
| title         | VARCHAR(255)       | False    | False |               |
| description   | TEXT               | True     | False |               |
| url           | VARCHAR(500)       | True     | False |               |
| training_type | Enum(TrainingType) | False    | False |               |
| category_id   | INTEGER            | False    | False | categories.id |
| is_published  | BOOLEAN            | False    | False |               |
| created_by_id | UUID               | False    | False | users.id      |
| created_at    | TIMESTAMP          | False    | False |               |
| updated_at    | TIMESTAMP          | False    | False |               |

## training_catalog_skills

| Column              | Type    | Nullable | PK    | FK                  |
| ------------------- | ------- | -------- | ----- | ------------------- |
| id                  | INTEGER | False    | True  |                     |
| training_catalog_id | UUID    | False    | False | training_catalog.id |
| skill_id            | INTEGER | False    | False | skills.id           |
| proficiency_granted | INTEGER | False    | False |                     |

## training_enrollments

| Column              | Type                   | Nullable | PK    | FK                  |
| ------------------- | ---------------------- | -------- | ----- | ------------------- |
| id                  | UUID                   | False    | True  |                     |
| training_catalog_id | UUID                   | False    | False | training_catalog.id |
| collaborator_id     | UUID                   | False    | False | collaborators.id    |
| status              | Enum(EnrollmentStatus) | False    | False |                     |
| rejection_reason    | TEXT                   | True     | False |                     |
| reviewed_by_id      | UUID                   | True     | False | users.id            |
| enrolled_at         | TIMESTAMP              | False    | False |                     |
| completed_at        | TIMESTAMP              | True     | False |                     |
| reviewed_at         | TIMESTAMP              | True     | False |                     |

## trainings

| Column          | Type         | Nullable | PK    | FK               |
| --------------- | ------------ | -------- | ----- | ---------------- |
| id              | UUID         | False    | True  |                  |
| collaborator_id | UUID         | False    | False | collaborators.id |
| title           | VARCHAR(255) | False    | False |                  |
| location        | VARCHAR(255) | True     | False |                  |
| start_date      | DATE         | False    | False |                  |
| end_date        | DATE         | True     | False |                  |
| description     | TEXT         | True     | False |                  |

## users

| Column          | Type             | Nullable | PK    | FK             |
| --------------- | ---------------- | -------- | ----- | -------------- |
| id              | UUID             | False    | True  |                |
| first_name      | VARCHAR(255)     | True     | False |                |
| last_name       | VARCHAR(255)     | True     | False |                |
| email           | VARCHAR(255)     | False    | False |                |
| is_onboarded    | BOOLEAN          | False    | False |                |
| image_url       | TEXT             | True     | False |                |
| system_role     | Enum(SystemRole) | False    | False |                |
| department_id   | INTEGER          | True     | False | departments.id |
| job_position_id | INTEGER          | True     | False | positions.id   |
| created_at      | TIMESTAMP        | False    | False |                |
| updated_at      | TIMESTAMP        | False    | False |                |

## work_experiences

| Column          | Type         | Nullable | PK    | FK               |
| --------------- | ------------ | -------- | ----- | ---------------- |
| id              | UUID         | False    | True  |                  |
| collaborator_id | UUID         | False    | False | collaborators.id |
| role            | VARCHAR(255) | False    | False |                  |
| company         | VARCHAR(255) | False    | False |                  |
| start_date      | DATE         | False    | False |                  |
| end_date        | DATE         | True     | False |                  |
| is_current      | BOOLEAN      | False    | False |                  |
| description     | TEXT         | True     | False |                  |
| company_address | VARCHAR(255) | True     | False |                  |
| company_website | VARCHAR(255) | True     | False |                  |

---

# Canonical Enums

Reference these values for all status-based logic and frontend selects.

### ApplicationStatus

`PENDING`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`, `WITHDRAWN`, `ASSIGNED`

### AttachmentType

`FILE`, `LINK`

### CapacityStatus

`NORMAL`, `OVER_ALLOCATED`, `UNDER_UTILIZED`

### EnrollmentStatus

`ENROLLED`, `PENDING_VERIFICATION`, `APPROVED`, `REJECTED`

### MobilityStatus

`NO_STATUS`, `NOT_OPEN`, `OPEN`

### NotificationType

`INFO`, `SUCCESS`, `WARNING`, `ERROR`, `ACTION_REQUIRED`

### ProjectNeedStatus

`DRAFT`, `OPEN`, `FULFILLED`, `CANCELLED`

### ProjectStatus

`ACTIVE`, `COMPLETED`, `ARCHIVED`

### RejectionCategory

`SKILL_MISMATCH`, `CAPACITY_ISSUE`, `PROFILE_INCOMPLETE`, `POSITION_FILLED`, `OTHER`

### SkillOrigin

`MANUAL`, `CV_EXTRACTION`, `AI_RECOMMENDATION`, `REQUESTED`, `TRAINING_COMPLETION`

### SkillRequestStatus

`PENDING`, `APPROVED`, `REJECTED`

### SystemRole

`COLLABORATOR`, `TALENT_MANAGER`, `ADMIN`

### TrainingType

`INTERNAL`, `EXTERNAL`
