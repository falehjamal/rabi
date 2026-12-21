package models

import (
	"time"

	"go.laravel.com/model"
)

type Budget struct {
	model.Model

	ID        int64     `json:"id"`
	Name      string    `json:"name"`
	Category  string    `json:"category"`
	Quantity  int64     `json:"quantity"`
	Unit      string    `json:"unit"`
	UnitPrice int64     `json:"unit_price"`
	CreatedAt time.Time `json:"-"`
	UpdatedAt time.Time `json:"-"`
}

func (b Budget) BaseTotal() int64 {
	return b.Quantity * b.UnitPrice
}

type BudgetItem struct {
	model.Model

	ID          int64     `json:"id"`
	BudgetID    int64     `json:"budget_id"`
	Section     string    `json:"section"`
	Subsection  *string   `json:"subsection"`
	Description *string   `json:"description"`
	Quantity    int64     `json:"quantity"`
	UnitPrice   int64     `json:"unit_price"`
	Position    int64     `json:"position"`
	CreatedAt   time.Time `json:"-"`
	UpdatedAt   time.Time `json:"-"`
}

func (i BudgetItem) Total() int64 {
	return i.Quantity * i.UnitPrice
}
