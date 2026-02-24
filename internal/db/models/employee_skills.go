package models

type EmployeeSkill struct {
	BaseModel

	EmployeeProfileID uint            `gorm:"not null;index;uniqueIndex:ux_employee_skill" json:"employee_profile_id"`
	EmployeeProfile   EmployeeProfile `gorm:"constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"-"`

	SkillID uint  `gorm:"not null;index;uniqueIndex:ux_employee_skill" json:"skill_id"`
	Skill   Skill `gorm:"constraint:OnUpdate:CASCADE,OnDelete:RESTRICT;" json:"-"`

	Level      float64 `gorm:"not null;default:0" json:"level"`
	YearsUsing float64 `gorm:"not null;default:0" json:"years_using"`
}
