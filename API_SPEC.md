# FastAPI API Specification

> **System Note:** Generated offline via FastAPI.openapi().

## POST `/api/v1/auth/otp/request`
**Summary:** Request Otp

**Request Body (application/json):** `OTPRequest`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/auth/otp/verify`
**Summary:** Verify Otp

**Request Body (application/json):** `OTPVerifyRequest`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/auth/logout`
**Summary:** Logout

**Responses:**
- `200`: Successful Response

---

## POST `/api/v1/auth/token`
**Summary:** Refresh

**Responses:**
- `200`: Successful Response

---

## POST `/api/v1/upload/`
**Summary:** Upload

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (multipart/form-data):** `Body_upload_api_v1_upload__post`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/users/me/onboard`
**Summary:** Onboard Me

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `OnboardRequest`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/users/me`
**Summary:** Me

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/users/me`
**Summary:** Update Me

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `UserUpdate`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/users/me`
**Summary:** Delete Me

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/category`
**Summary:** Get Categories

| Name | In | Type | Required |
| --- | --- | --- | --- |
| count_skills | query | boolean | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/skills`
**Summary:** Get Skills

| Name | In | Type | Required |
| --- | --- | --- | --- |
| search | query | any | False |
| categoryId | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/skills/cascading-search`
**Summary:** Get Skills Cascading Search

| Name | In | Type | Required |
| --- | --- | --- | --- |
| search | query | any | False |
| parentCategoryId | query | integer | True |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/skills/collaborator/browse`
**Summary:** Get Collaborator Browse

| Name | In | Type | Required |
| --- | --- | --- | --- |
| search | query | any | False |
| categoryId | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/notifications/dropdown`
**Summary:** Get Dropdown Notifications

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/notifications`
**Summary:** Get Notifications

| Name | In | Type | Required |
| --- | --- | --- | --- |
| is_read | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/notifications/read-all`
**Summary:** Mark All As Read

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/notifications/{notification_id}/read`
**Summary:** Mark As Read

| Name | In | Type | Required |
| --- | --- | --- | --- |
| notification_id | path | integer | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/profiles/{collaborator_id}`
**Summary:** Get Profile

| Name | In | Type | Required |
| --- | --- | --- | --- |
| collaborator_id | path | string | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/profiles/{collaborator_id}/tiny`
**Summary:** Get Profile Tiny

| Name | In | Type | Required |
| --- | --- | --- | --- |
| collaborator_id | path | string | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/collaborator/skills`
**Summary:** Get My Skills

| Name | In | Type | Required |
| --- | --- | --- | --- |
| category_id | query | any | False |
| search | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/collaborator/skills`
**Summary:** Add Skills

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `AddSkillsRequest`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/collaborator/skills`
**Summary:** Remove Skills

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `RemoveSkillsRequest`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/collaborator/skills/{skill_id}`
**Summary:** Update Skill Proficiency

| Name | In | Type | Required |
| --- | --- | --- | --- |
| skill_id | path | integer | True |
| Authorization | header | any | False |

**Request Body (application/json):** `UpdateProficiencyRequest`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/collaborator/skill-requests`
**Summary:** List My Skill Requests

| Name | In | Type | Required |
| --- | --- | --- | --- |
| status | query | any | False |
| search | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/collaborator/skill-requests`
**Summary:** Create Skill Request

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `SkillRequestSubmit`

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/collaborator/skill-requests/{request_id}`
**Summary:** Delete Skill Request

| Name | In | Type | Required |
| --- | --- | --- | --- |
| request_id | path | integer | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/collaborator/certification`
**Summary:** Get All

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/collaborator/certification`
**Summary:** Add One

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `CertificationCreate`

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/collaborator/certification/{cert_id}`
**Summary:** Update One

| Name | In | Type | Required |
| --- | --- | --- | --- |
| cert_id | path | string | True |
| Authorization | header | any | False |

**Request Body (application/json):** `CertificationUpdate`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/collaborator/certification/{cert_id}`
**Summary:** Delete One

| Name | In | Type | Required |
| --- | --- | --- | --- |
| cert_id | path | string | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/collaborator/education`
**Summary:** Get All

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/collaborator/education`
**Summary:** Add One

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `EducationCreate`

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/collaborator/education/{edu_id}`
**Summary:** Update One

| Name | In | Type | Required |
| --- | --- | --- | --- |
| edu_id | path | string | True |
| Authorization | header | any | False |

**Request Body (application/json):** `EducationUpdate`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/collaborator/education/{edu_id}`
**Summary:** Delete One

| Name | In | Type | Required |
| --- | --- | --- | --- |
| edu_id | path | string | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/collaborator/profile/me`
**Summary:** Get Me

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/collaborator/profile/me`
**Summary:** Update Me

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `CollaboratorUpdateRequest`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/collaborator/profile/contact`
**Summary:** Update Contact Info

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `ContactInfoUpdateRequest`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/collaborator/profile/cv`
**Summary:** Upload Cv

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (multipart/form-data):** `Body_upload_cv_api_v1_collaborator_profile_cv_post`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/collaborator/profile/cv`
**Summary:** Delete Cv

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/collaborator/training`
**Summary:** Get All

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/collaborator/training`
**Summary:** Add One

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `TrainingCreate`

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/collaborator/training/{trn_id}`
**Summary:** Update One

| Name | In | Type | Required |
| --- | --- | --- | --- |
| trn_id | path | string | True |
| Authorization | header | any | False |

**Request Body (application/json):** `TrainingUpdate`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/collaborator/training/{trn_id}`
**Summary:** Delete One

| Name | In | Type | Required |
| --- | --- | --- | --- |
| trn_id | path | string | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/collaborator/work-experience`
**Summary:** Get All

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/collaborator/work-experience`
**Summary:** Add One

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `WorkExperienceCreate`

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/collaborator/work-experience/{exp_id}`
**Summary:** Update One

| Name | In | Type | Required |
| --- | --- | --- | --- |
| exp_id | path | string | True |
| Authorization | header | any | False |

**Request Body (application/json):** `WorkExperienceUpdate`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/collaborator/work-experience/{exp_id}`
**Summary:** Delete One

| Name | In | Type | Required |
| --- | --- | --- | --- |
| exp_id | path | string | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/collaborator/projects/roles/{role_id}/apply`
**Summary:** Apply To Role

| Name | In | Type | Required |
| --- | --- | --- | --- |
| role_id | path | integer | True |
| Authorization | header | any | False |

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/collaborator/projects/applications/{application_id}`
**Summary:** Withdraw Application

| Name | In | Type | Required |
| --- | --- | --- | --- |
| application_id | path | integer | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/collaborator/projects/applications`
**Summary:** List My Applications

| Name | In | Type | Required |
| --- | --- | --- | --- |
| q | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/collaborator/projects`
**Summary:** Browse Projects

| Name | In | Type | Required |
| --- | --- | --- | --- |
| search | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/collaborator/projects/{project_id}`
**Summary:** Get Project Detail

| Name | In | Type | Required |
| --- | --- | --- | --- |
| project_id | path | string | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/collaborator/training-catalog`
**Summary:** Browse Catalog

| Name | In | Type | Required |
| --- | --- | --- | --- |
| search | query | any | False |
| category_id | query | any | False |
| skill_id | query | any | False |
| training_type | query | any | False |
| open_now | query | boolean | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/collaborator/training-catalog/{catalog_id}/enroll`
**Summary:** Enroll

| Name | In | Type | Required |
| --- | --- | --- | --- |
| catalog_id | path | string | True |
| Authorization | header | any | False |

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/collaborator/training-catalog/enrollments/{enrollment_id}/submit`
**Summary:** Submit Completion

| Name | In | Type | Required |
| --- | --- | --- | --- |
| enrollment_id | path | string | True |
| Authorization | header | any | False |

**Request Body (application/json):** `EnrollmentSubmitRequest`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/collaborator/training-catalog/enrollments`
**Summary:** List My Enrollments

| Name | In | Type | Required |
| --- | --- | --- | --- |
| status | query | any | False |
| q | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/collaborator/training-catalog/enrollments/{enrollment_id}`
**Summary:** Cancel Enrollment

| Name | In | Type | Required |
| --- | --- | --- | --- |
| enrollment_id | path | string | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/collaborator/cv/parse`
**Summary:** Parse Cv

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (multipart/form-data):** `Body_parse_cv_api_v1_collaborator_cv_parse_post`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/collaborator/my-projects`
**Summary:** Get My Projects

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/collaborator/recommendations/skills`
**Summary:** Get Skill Recommendations

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/collaborator/projects/roles/{role_id}/training-recommendations`
**Summary:** Get Training Recommendations

| Name | In | Type | Required |
| --- | --- | --- | --- |
| role_id | path | integer | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/collaborator/overview`
**Summary:** Get Collaborator Overview

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/admin/users`
**Summary:** List Users

| Name | In | Type | Required |
| --- | --- | --- | --- |
| search | query | any | False |
| role | query | any | False |
| department_id | query | any | False |
| job_position_id | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/admin/users`
**Summary:** Create User

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `AdminUserCreate`

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/admin/users/{user_id}`
**Summary:** Update User

| Name | In | Type | Required |
| --- | --- | --- | --- |
| user_id | path | string | True |
| Authorization | header | any | False |

**Request Body (application/json):** `AdminUserUpdate`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/admin/users/{user_id}`
**Summary:** Delete User

| Name | In | Type | Required |
| --- | --- | --- | --- |
| user_id | path | string | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/admin/users/batch`
**Summary:** Batch Create Users

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `AdminUserBatchPayload`

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/admin/departments`
**Summary:** List Departments

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/admin/departments`
**Summary:** Create Department

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `DepartmentCreate`

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/admin/departments/{dept_id}`
**Summary:** Update Department

| Name | In | Type | Required |
| --- | --- | --- | --- |
| dept_id | path | integer | True |
| Authorization | header | any | False |

**Request Body (application/json):** `DepartmentUpdate`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/admin/departments/{dept_id}`
**Summary:** Delete Department

| Name | In | Type | Required |
| --- | --- | --- | --- |
| dept_id | path | integer | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/admin/positions`
**Summary:** List Positions

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/admin/positions`
**Summary:** Create Position

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `PositionCreate`

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/admin/positions/{pos_id}`
**Summary:** Update Position

| Name | In | Type | Required |
| --- | --- | --- | --- |
| pos_id | path | integer | True |
| Authorization | header | any | False |

**Request Body (application/json):** `PositionUpdate`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/admin/positions/{pos_id}`
**Summary:** Delete Position

| Name | In | Type | Required |
| --- | --- | --- | --- |
| pos_id | path | integer | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/admin/overview`
**Summary:** Get Admin Overview

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/projects/applications`
**Summary:** List All Applications

| Name | In | Type | Required |
| --- | --- | --- | --- |
| status | query | any | False |
| projectId | query | any | False |
| roleId | query | any | False |
| q | query | any | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/projects/roles/{role_id}/applications`
**Summary:** List Applications

| Name | In | Type | Required |
| --- | --- | --- | --- |
| role_id | path | integer | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/talent-manager/projects/applications/{application_id}/review`
**Summary:** Review Application

| Name | In | Type | Required |
| --- | --- | --- | --- |
| application_id | path | integer | True |
| Authorization | header | any | False |

**Request Body (application/json):** `ApplicationReviewRequest`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/talent-manager/projects/`
**Summary:** Create Project

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `ProjectCreate`

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/projects/`
**Summary:** List Projects

| Name | In | Type | Required |
| --- | --- | --- | --- |
| search | query | any | False |
| status | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/projects/{project_id}`
**Summary:** Get Project

| Name | In | Type | Required |
| --- | --- | --- | --- |
| project_id | path | string | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/talent-manager/projects/{project_id}`
**Summary:** Update Project

| Name | In | Type | Required |
| --- | --- | --- | --- |
| project_id | path | string | True |
| Authorization | header | any | False |

**Request Body (application/json):** `ProjectUpdate`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/talent-manager/projects/{project_id}`
**Summary:** Archive Or Delete Project

| Name | In | Type | Required |
| --- | --- | --- | --- |
| project_id | path | string | True |
| hard | query | boolean | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/projects/{project_id}/roster`
**Summary:** Get Project Roster

| Name | In | Type | Required |
| --- | --- | --- | --- |
| project_id | path | string | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/talent-manager/projects/{project_id}/roles`
**Summary:** Create Role

| Name | In | Type | Required |
| --- | --- | --- | --- |
| project_id | path | string | True |
| Authorization | header | any | False |

**Request Body (application/json):** `ProjectRoleCreate`

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/talent-manager/projects/roles/{role_id}`
**Summary:** Update Role

| Name | In | Type | Required |
| --- | --- | --- | --- |
| role_id | path | integer | True |
| Authorization | header | any | False |

**Request Body (application/json):** `ProjectRoleUpdate`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/talent-manager/projects/roles/{role_id}`
**Summary:** Cancel Role

| Name | In | Type | Required |
| --- | --- | --- | --- |
| role_id | path | integer | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/talent-manager/projects/roles/{role_id}/publish`
**Summary:** Toggle Publish

| Name | In | Type | Required |
| --- | --- | --- | --- |
| role_id | path | integer | True |
| Authorization | header | any | False |

**Request Body (application/json):** `PublishToggleRequest`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/talent-manager/projects/roles/{role_id}/assign`
**Summary:** Direct Assign

| Name | In | Type | Required |
| --- | --- | --- | --- |
| role_id | path | integer | True |
| Authorization | header | any | False |

**Request Body (application/json):** `DirectAssignRequest`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/talent-manager/projects/roles/{role_id}/assignments/{assignment_id}`
**Summary:** Unassign

| Name | In | Type | Required |
| --- | --- | --- | --- |
| role_id | path | integer | True |
| assignment_id | path | integer | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/projects/roles/{role_id}/candidates`
**Summary:** List eligible candidates for a role (capacity + assignment filtered)

| Name | In | Type | Required |
| --- | --- | --- | --- |
| role_id | path | integer | True |
| q | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/projects/roles/{role_id}/ai-recommend`
**Summary:** AI staffing recommendation for a role (on-demand)

| Name | In | Type | Required |
| --- | --- | --- | --- |
| role_id | path | integer | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/talent-manager/projects/roles/{role_id}/rank-applications`
**Summary:** AI-powered ranking of pending applications for a role (on-demand)

| Name | In | Type | Required |
| --- | --- | --- | --- |
| role_id | path | integer | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/talent-manager/projects/roles/{role_id}/assignments/by-collaborator/{collaborator_id}`
**Summary:** Unassign By Collaborator

| Name | In | Type | Required |
| --- | --- | --- | --- |
| role_id | path | integer | True |
| collaborator_id | path | string | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/collaborators`
**Summary:** Search Collaborators

| Name | In | Type | Required |
| --- | --- | --- | --- |
| q | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/collaborators/talent-pool`
**Summary:** List Talent Pool (HR Users Dashboard)

| Name | In | Type | Required |
| --- | --- | --- | --- |
| search | query | any | False |
| department_id | query | any | False |
| job_position_id | query | any | False |
| sort_by | query | any | False |
| sort_order | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/collaborators/{collaborator_id}`
**Summary:** Get Collaborator Profile

| Name | In | Type | Required |
| --- | --- | --- | --- |
| collaborator_id | path | string | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/talent-manager/collaborators/{collaborator_id}/skills/{skill_id}/verify`
**Summary:** Set Skill Verification State

| Name | In | Type | Required |
| --- | --- | --- | --- |
| collaborator_id | path | string | True |
| skill_id | path | integer | True |
| Authorization | header | any | False |

**Request Body (application/json):** `VerifySkillRequest`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/categories/tree`
**Summary:** Get Category Tree

| Name | In | Type | Required |
| --- | --- | --- | --- |
| search | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/categories`
**Summary:** Get Categories

| Name | In | Type | Required |
| --- | --- | --- | --- |
| search | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/talent-manager/categories`
**Summary:** Create Category

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `CategoryCreate`

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/talent-manager/categories/{category_id}`
**Summary:** Update Category

| Name | In | Type | Required |
| --- | --- | --- | --- |
| category_id | path | integer | True |
| Authorization | header | any | False |

**Request Body (application/json):** `CategoryUpdate`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/talent-manager/categories/{category_id}`
**Summary:** Delete Category

| Name | In | Type | Required |
| --- | --- | --- | --- |
| category_id | path | integer | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/skills`
**Summary:** List Skills

| Name | In | Type | Required |
| --- | --- | --- | --- |
| search | query | any | False |
| category_id | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/talent-manager/skills`
**Summary:** Create Skill

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `SkillCreate`

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/talent-manager/skills/{skill_id}`
**Summary:** Update Skill

| Name | In | Type | Required |
| --- | --- | --- | --- |
| skill_id | path | integer | True |
| Authorization | header | any | False |

**Request Body (application/json):** `SkillUpdate`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/talent-manager/skills/{skill_id}`
**Summary:** Delete Skill

| Name | In | Type | Required |
| --- | --- | --- | --- |
| skill_id | path | integer | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/talent-manager/skills/bulk-delete`
**Summary:** Delete Multiple Skills

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `DeleteMultipleSkillsRequest`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/talent-manager/skills/ai-generate`
**Summary:** Ai Generate Skills

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `AIGenerateRequest`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/talent-manager/skills/bulk`
**Summary:** Bulk Create Skills

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `BulkSkillCreate`

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/skill-requests`
**Summary:** List Skill Requests

| Name | In | Type | Required |
| --- | --- | --- | --- |
| status | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/talent-manager/skill-requests/bulk-decline`
**Summary:** Bulk Decline Skill Requests

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `SkillRequestBulkDeclinePayload`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/talent-manager/skill-requests/{request_id}/approve`
**Summary:** Approve Skill Request

| Name | In | Type | Required |
| --- | --- | --- | --- |
| request_id | path | integer | True |
| Authorization | header | any | False |

**Request Body (application/json):** `SkillRequestApprovePayload`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/training-catalog`
**Summary:** List Catalog

| Name | In | Type | Required |
| --- | --- | --- | --- |
| search | query | any | False |
| category_id | query | any | False |
| training_type | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## POST `/api/v1/talent-manager/training-catalog`
**Summary:** Create Catalog

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Request Body (application/json):** `TrainingCatalogCreate`

**Responses:**
- `201`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/talent-manager/training-catalog/{catalog_id}`
**Summary:** Update Catalog

| Name | In | Type | Required |
| --- | --- | --- | --- |
| catalog_id | path | string | True |
| Authorization | header | any | False |

**Request Body (application/json):** `TrainingCatalogUpdate`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## DELETE `/api/v1/talent-manager/training-catalog/{catalog_id}`
**Summary:** Delete Catalog

| Name | In | Type | Required |
| --- | --- | --- | --- |
| catalog_id | path | string | True |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/training-catalog/{catalog_id}/enrollments`
**Summary:** List Catalog Enrollments

| Name | In | Type | Required |
| --- | --- | --- | --- |
| catalog_id | path | string | True |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/training-catalog/verifications`
**Summary:** List Verifications

| Name | In | Type | Required |
| --- | --- | --- | --- |
| status | query | any | False |
| search | query | any | False |
| page | query | integer | False |
| size | query | integer | False |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## PATCH `/api/v1/talent-manager/training-catalog/verifications/{enrollment_id}`
**Summary:** Review Enrollment

| Name | In | Type | Required |
| --- | --- | --- | --- |
| enrollment_id | path | string | True |
| Authorization | header | any | False |

**Request Body (application/json):** `EnrollmentReviewRequest`

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

## GET `/api/v1/talent-manager/overview`
**Summary:** Get Hr Overview

| Name | In | Type | Required |
| --- | --- | --- | --- |
| Authorization | header | any | False |

**Responses:**
- `200`: Successful Response
- `422`: Validation Error

---

