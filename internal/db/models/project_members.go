package models

import "time"

type ProjectMemberRole string

const (
	ProjectRoleContributor ProjectMemberRole = "contributor"
	ProjectRoleLead        ProjectMemberRole = "lead"
)

type ProjectMember struct {
	BaseModel

	ProjectID uint    `gorm:"not null;index;uniqueIndex:ux_project_employee" json:"project_id"`
	Project   Project `gorm:"constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"-"`

	EmployeeProfileID uint            `gorm:"not null;index;uniqueIndex:ux_project_employee" json:"employee_profile_id"`
	Employee          EmployeeProfile `gorm:"constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"-"`

	Role ProjectMemberRole `gorm:"type:varchar(30);not null;default:'contributor';check:project_member_role_check,role IN ('contributor','lead')" json:"role"`

	JoinedAt time.Time  `gorm:"not null;default:CURRENT_TIMESTAMP" json:"joined_at"`
	LeftAt   *time.Time `json:"left_at,omitempty"`
}
