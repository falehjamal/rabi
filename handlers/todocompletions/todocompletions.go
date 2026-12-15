package todocompletions

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Store(r *web.Request) *web.Response {
	return setDone(r, true)
}

func Destroy(r *web.Request) *web.Response {
	return setDone(r, false)
}

func setDone(r *web.Request, done bool) *web.Response {
	item, err := model.FromRoute[models.Todo](r, "todo")
	if err != nil {
		return web.Fail(err)
	}
	item.Done = done
	if err := model.Save(r, &item); err != nil {
		return web.Fail(err)
	}
	return web.Back()
}
