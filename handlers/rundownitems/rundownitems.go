package rundownitems

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type itemForm struct {
	TimeLabel string `json:"time_label"`
	Title     string `json:"title"`
}

func (f *itemForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.TimeLabel, rule.Required.Message("Isi waktu."), rule.Max(40).Message("Waktu maksimal 40 karakter.")),
		rule.Field(&f.Title, rule.Required.Message("Isi nama acara."), rule.Max(160).Message("Nama acara maksimal 160 karakter.")),
	)
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[itemForm]()
	if err != nil {
		return web.Fail(err)
	}
	position, err := nextPosition(r)
	if err != nil {
		return web.Fail(err)
	}
	item := models.RundownItem{TimeLabel: form.TimeLabel, Title: form.Title, Position: position}
	if err := model.Create(r, &item); err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("rundown.index")
}

func Update(r *web.Request) *web.Response {
	form, err := r.Validate[itemForm]()
	if err != nil {
		return web.Fail(err)
	}
	item, err := model.FromRoute[models.RundownItem](r, "item")
	if err != nil {
		return web.Fail(err)
	}
	item.TimeLabel = form.TimeLabel
	item.Title = form.Title
	if err := model.Save(r, &item); err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("rundown.index")
}

func Destroy(r *web.Request) *web.Response {
	item, err := model.FromRoute[models.RundownItem](r, "item")
	if err != nil {
		return web.Fail(err)
	}
	if err := model.Delete(r, &item); err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("rundown.index")
}

func nextPosition(ctx context.Context) (int64, error) {
	last, err := model.Query[models.RundownItem]().OrderByDesc("position").OrderByDesc("id").First(ctx)
	if db.IsNotFound(err) {
		return 1, nil
	}
	if err != nil {
		return 0, err
	}
	return last.Position + 1, nil
}
