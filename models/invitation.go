package models

import (
	"time"

	"go.laravel.com/model"
)

const (
	InvitationCategoryFaleh   = "faleh"
	InvitationCategoryMerdika = "merdika"
)

var InvitationSubCategories = []string{
	"INSTALASI FARMASI",
	"RS Other",
	"STIFAR",
	"SMP",
	"SD",
	"Perum",
	"EX RS",
}

type Invitation struct {
	model.Model

	ID          int64     `json:"id"`
	Name        string    `json:"name"`
	Category    string    `json:"category"`
	SubCategory *string   `json:"sub_category"`
	Phone       *string   `json:"phone"`
	Address     *string   `json:"address"`
	CreatedAt   time.Time `json:"-"`
	UpdatedAt   time.Time `json:"-"`
}
