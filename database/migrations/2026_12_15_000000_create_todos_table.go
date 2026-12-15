package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createTodosTable(ctx context.Context) error {
	return schema.Create(ctx, "todos", func(table *schema.Blueprint) {
		table.ID()
		table.String("title").Length(160)
		table.Date("due_on")
		table.Boolean("done").Default(false)
		table.Timestamps()
		table.Index("done", "due_on", "id")
	})
}
