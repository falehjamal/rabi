package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createRundownItemsTable(ctx context.Context) error {
	return schema.Create(ctx, "rundown_items", func(table *schema.Blueprint) {
		table.ID()
		table.String("time_label").Length(40)
		table.String("title").Length(160)
		table.Integer("position")
		table.Timestamps()
		table.Index("position", "id")
	})
}
