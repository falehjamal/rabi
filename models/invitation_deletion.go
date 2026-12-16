package models

import (
	"time"

	"go.laravel.com/model"
)

type InvitationDeletion struct {
	model.Model

	ID        int64     `json:"id"`
	Name      string    `json:"name"`
	Category  string    `json:"category"`
	DeletedBy string    `json:"deleted_by"`
	CreatedAt time.Time `json:"deleted_at"`
}
