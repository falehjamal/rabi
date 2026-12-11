package siterundown

import (
	"go.laravel.com/head"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/actions"
)

func Show(r *web.Request) *web.Response {
	page, items, err := actions.LoadRundown(r)
	if err != nil {
		return web.Fail(err)
	}
	head.Merge(r, head.Head{
		Title:         "Rundown acara",
		TitleTemplate: "%s",
		Description:   "Susunan acara pernikahan " + page.Names + ".",
		ThemeColors:   []head.ThemeColor{{Color: "#f7f3ea"}},
	})
	return inertia.Render("Site/Rundown", inertia.Props{"page": page, "items": items})
}
