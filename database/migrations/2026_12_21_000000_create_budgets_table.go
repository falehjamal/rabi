package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createBudgetsTable(ctx context.Context) error {
	return schema.Create(ctx, "budgets", func(table *schema.Blueprint) {
		table.ID()
		table.String("name").Length(160)
		table.String("category").Length(20)
		table.BigInteger("quantity").Default(1)
		table.String("unit").Length(20)
		table.BigInteger("unit_price").Default(0)
		table.Timestamps()
		table.Index("category", "id")
	})
}
