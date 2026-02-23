package models

import (
	"time"

	"gorm.io/gorm"
)

type User struct {
	ID        uint   `gorm:"primaryKey" json:"id"`
	FirstName string `gorm:"type:varchar(100); not null" json:"firstName"`
	LastName  string `gorm:"type:varchar(100); not null" json:"lastName"`
	Email     string `gorm:"type:varchar(255); not null; unique" json:"email"`

	Image     string `gorm:"type:varchar(255); default:https://avatar.iran.liara.run/public" json:"image"`

	Password  string `gorm:"type:varchar(255)" json:"-"`
	Verified bool `gorm:"not null;default:false" json:"verified"`

	Role Role `gorm:"type:varchar(20);not null;default:'employee';check:role_check,role IN ('hr','manager','employee')" json:"role"`


	// nullable because HR accounts may not use codes.
	VerificationCode   *string    `gorm:"type:varchar(12)" json:"-"`
	CodeExpirationTime *time.Time `gorm:"type:timestamp" json:"-"`

	CreatedAt time.Time      `json:"createdAt"`
	UpdatedAt time.Time      `json:"updatedAt"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}