package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func addSubCategoryToInvitations(ctx context.Context) error {
	return schema.Alter(ctx, "invitations", func(table *schema.Blueprint) {
		table.String("sub_category").Length(40).Nullable().After("category")
		table.Index("sub_category", "id")
	})
}
