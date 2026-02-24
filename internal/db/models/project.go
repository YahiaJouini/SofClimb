package models

type Project struct {
	BaseModel

	Code        string `gorm:"type:varchar(50);not null;uniqueIndex" json:"code"` // e.g. "PFE-2026-01"
	Name        string `gorm:"type:varchar(160);not null" json:"name"`
	Description string `gorm:"type:text" json:"description,omitempty"`

	DepartmentID uint       `gorm:"not null;index" json:"department_id"`
	Department   Department `gorm:"constraint:OnUpdate:CASCADE,OnDelete:RESTRICT;" json:"-"`

	ManagerProfileID uint           `gorm:"not null;index" json:"manager_profile_id"`
	Manager          ManagerProfile `gorm:"constraint:OnUpdate:CASCADE,OnDelete:RESTRICT;" json:"-"`
}
