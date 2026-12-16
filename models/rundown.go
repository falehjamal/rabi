package models

import (
	"time"

	"go.laravel.com/model"
)

type RundownPage struct {
	model.Model

	ID           int64     `json:"id"`
	Names        string    `json:"names"`
	DateLabel    string    `json:"date_label"`
	AkadPlace    string    `json:"akad_place"`
	ResepsiPlace string    `json:"resepsi_place"`
	CreditLabel  string    `json:"credit_label"`
	CreditName   string    `json:"credit_name"`
	CreatedAt    time.Time `json:"-"`
	UpdatedAt    time.Time `json:"-"`
}

type RundownItem struct {
	model.Model

	ID        int64     `json:"id"`
	TimeLabel string    `json:"time_label"`
	Title     string    `json:"title"`
	Position  int64     `json:"position"`
	CreatedAt time.Time `json:"-"`
	UpdatedAt time.Time `json:"-"`
}
