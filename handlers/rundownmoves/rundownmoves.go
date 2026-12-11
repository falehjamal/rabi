package rundownmoves

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type moveForm struct {
	Direction string `json:"direction"`
}

func (f *moveForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Direction, rule.Required.Message("Pilih arah."), rule.In("up", "down").Message("Arah tidak dikenal.")),
	)
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[moveForm]()
	if err != nil {
		return web.Fail(err)
	}
	current, err := model.FromRoute[models.RundownItem](r, "item")
	if err != nil {
		return web.Fail(err)
	}
	items, err := model.Query[models.RundownItem]().OrderBy("position").OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	index := -1
	for i := range items {
		if items[i].ID == current.ID {
			index = i
			break
		}
	}
	target := index
	if form.Direction == "up" {
		target = index - 1
	}
	if form.Direction == "down" {
		target = index + 1
	}
	if index < 0 || target < 0 || target >= len(items) {
		return web.RedirectRoute("rundown.index")
	}
	items[index].Position, items[target].Position = items[target].Position, items[index].Position
	err = db.Transaction(r, func(ctx context.Context) error {
		if err := model.Save(ctx, &items[index]); err != nil {
			return err
		}
		return model.Save(ctx, &items[target])
	})
	if err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("rundown.index")
}
