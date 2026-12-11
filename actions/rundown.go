package actions

import (
	"context"
	"fmt"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/models"
)

func LoadRundown(ctx context.Context) (models.RundownPage, []models.RundownItem, error) {
	page, err := model.Query[models.RundownPage]().OrderBy("id").First(ctx)
	if db.IsNotFound(err) {
		page = models.RundownPage{Names: "Faleh & Merdika"}
		err = nil
	}
	if err != nil {
		return models.RundownPage{}, nil, fmt.Errorf("membaca halaman rundown: %w", err)
	}
	items, err := model.Query[models.RundownItem]().OrderBy("position").OrderBy("id").Get(ctx)
	if err != nil {
		return models.RundownPage{}, nil, fmt.Errorf("membaca acara rundown: %w", err)
	}
	return page, items, nil
}
