package rundown

import (
	"go.laravel.com/head"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/actions"
)

func Index(r *web.Request) *web.Response {
	page, items, err := actions.LoadRundown(r)
	if err != nil {
		return web.Fail(err)
	}
	head.Merge(r, head.Head{Title: "Rundown", TitleTemplate: "%s"})
	return inertia.Render("Rundown/Index", inertia.Props{"page": page, "items": items})
}
