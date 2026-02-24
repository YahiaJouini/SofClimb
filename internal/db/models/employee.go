package models

type EmployeeProfile struct {
	BaseModel

	UserID uint `gorm:"not null;uniqueIndex" json:"user_id"`
	User   User `gorm:"constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"-"`

	DepartmentID uint       `gorm:"not null;index" json:"department_id"`
	Department   Department `gorm:"constraint:OnUpdate:CASCADE,OnDelete:RESTRICT;" json:"-"`

	CurrentTitle       string  `gorm:"type:varchar(120);not null" json:"current_title"`
	YearsExperience    float64 `gorm:"not null;default:0" json:"years_experience"`
	AvailabilityMonths int     `gorm:"not null;default:0" json:"availability_months"`
}
