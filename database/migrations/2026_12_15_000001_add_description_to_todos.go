package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func addDescriptionToTodos(ctx context.Context) error {
	return schema.Alter(ctx, "todos", func(table *schema.Blueprint) {
		table.Text("description").Nullable()
	})
}
