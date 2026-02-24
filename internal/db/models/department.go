package models

// projet
type Department struct {
	BaseModel

	Code string `gorm:"type:varchar(50);not null;uniqueIndex" json:"code"`
	Name string `gorm:"type:varchar(120);not null" json:"name"`
}
