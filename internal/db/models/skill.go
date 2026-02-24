package models

type Skill struct {
	BaseModel

	Slug string `gorm:"type:varchar(80);not null;uniqueIndex" json:"slug"`
	Name string `gorm:"type:varchar(120);not null" json:"name"`
}
