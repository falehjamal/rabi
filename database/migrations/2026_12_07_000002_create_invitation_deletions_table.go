package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createInvitationDeletionsTable(ctx context.Context) error {
	return schema.Create(ctx, "invitation_deletions", func(table *schema.Blueprint) {
		table.ID()
		table.String("name").Length(150)
		table.String("category").Length(16)
		table.String("deleted_by")
		table.Timestamp("created_at")
		table.Index("created_at", "id")
	})
}
