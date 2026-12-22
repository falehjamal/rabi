package sitemaps

import (
	"go.laravel.com/head"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/actions"
)

func Show(r *web.Request) *web.Response {
	page, _, err := actions.LoadRundown(r)
	if err != nil {
		return web.Fail(err)
	}
	head.Merge(r, head.Head{
		Title:         "Peta lokasi",
		TitleTemplate: "%s",
		Description:   "Peta lokasi resepsi pernikahan " + page.Names + ".",
		ThemeColors:   []head.ThemeColor{{Color: "#f7f3ea"}},
	})
	return inertia.Render("Site/Maps", inertia.Props{"place": page.ResepsiPlace})
}
