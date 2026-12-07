package models

import "time"

const (
	InvitationCategoryFaleh   = "faleh"
	InvitationCategoryMerdika = "merdika"
)

type Invitation struct {
	ID        int64     `json:"id"`
	Name      string    `json:"name"`
	Category  string    `json:"category"`
	Phone     *string   `json:"phone"`
	Address   *string   `json:"address"`
	CreatedAt time.Time `json:"-"`
	UpdatedAt time.Time `json:"-"`
}
