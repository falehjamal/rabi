package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createInvitationsTable(ctx context.Context) error {
	return schema.Create(ctx, "invitations", func(table *schema.Blueprint) {
		table.ID()
		table.String("name").Length(150)
		table.String("category").Length(16)
		table.String("phone").Length(40).Nullable()
		table.Text("address").Nullable()
		table.Timestamps()
		table.Index("category", "id")
	})
}
