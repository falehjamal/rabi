package models

import "time"

type InvitationDeletion struct {
	ID        int64     `json:"id"`
	Name      string    `json:"name"`
	Category  string    `json:"category"`
	DeletedBy string    `json:"deleted_by"`
	CreatedAt time.Time `json:"deleted_at"`
}
