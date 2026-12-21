package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createBudgetItemsTable(ctx context.Context) error {
	return schema.Create(ctx, "budget_items", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("budget_id").Constrained().CascadeOnDelete()
		table.String("section").Length(120)
		table.String("subsection").Length(120).Nullable()
		table.String("description").Length(160).Nullable()
		table.BigInteger("quantity").Default(0)
		table.BigInteger("unit_price").Default(0)
		table.Integer("position")
		table.Timestamps()
		table.Index("budget_id", "position", "id")
	})
}
