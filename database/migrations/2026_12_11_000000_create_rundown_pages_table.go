package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createRundownPagesTable(ctx context.Context) error {
	return schema.Create(ctx, "rundown_pages", func(table *schema.Blueprint) {
		table.ID()
		table.String("names").Length(120)
		table.String("date_label").Length(80)
		table.String("akad_place").Length(160)
		table.String("resepsi_place").Length(160)
		table.String("credit_label").Length(40)
		table.String("credit_name").Length(80)
		table.Timestamps()
	})
}
