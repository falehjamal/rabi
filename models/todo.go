package models

import (
	"time"

	"go.laravel.com/date"
	"go.laravel.com/model"
)

type Todo struct {
	model.Model

	ID          int64     `json:"id"`
	Title       string    `json:"title"`
	Description *string   `json:"description"`
	DueOn       date.Date `json:"due_on"`
	Done        bool      `json:"done"`
	CreatedAt   time.Time `json:"-"`
	UpdatedAt   time.Time `json:"-"`
}
