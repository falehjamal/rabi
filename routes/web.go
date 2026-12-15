package routes

import (
	"net/http"
	"net/netip"
	"strings"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/head"
	"go.laravel.com/inertia"
	"go.laravel.com/middleware"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/invitationdeletions"
	"app/handlers/invitations"
	"app/handlers/login"
	"app/handlers/rundown"
	"app/handlers/rundownitems"
	"app/handlers/rundownmoves"
	"app/handlers/rundownpages"
	"app/handlers/site"
	"app/handlers/siterundown"
	"app/handlers/todocompletions"
	"app/handlers/todos"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
		route.Get("/login", login.Create).Name("login")
		route.Post("/login", login.Store).Middleware(middleware.ThrottlePerMinute(10))
	})

	route.Middleware(auth.Authenticate{}, web.MiddlewareFunc(privatePages)).Group(func(route *routing.Router) {
		route.Get("/", func(*web.Request) *web.Response {
			return web.RedirectRoute("invitations.index")
		}).Name("home")
		route.Post("/logout", login.Destroy).Name("logout")
		route.Resource("invitations", routing.Resource{
			Index:   invitations.Index,
			Create:  invitations.Create,
			Store:   invitations.Store,
			Show:    invitations.Show,
			Edit:    invitations.Edit,
			Destroy: invitations.Destroy,
		})
		route.Put("/invitations/{invitation}", invitations.Update).Name("invitations.update")
		route.Get("/invitation-deletions", invitationdeletions.Index).Name("invitation-deletions.index")
		route.Get("/rab", func(r *web.Request) *web.Response {
			head.Merge(r, head.Head{Title: "RAB", TitleTemplate: "%s"})
			return inertia.Render("Wedding/Placeholder", inertia.Props{"section": "rab"})
		}).Name("rab.index")
		route.Get("/rundown", rundown.Index).Name("rundown.index")
		route.Put("/rundown", rundownpages.Update).Name("rundown.update")
		route.Post("/rundown-items", rundownitems.Store).Name("rundown-items.store")
		route.Put("/rundown-items/{item}", rundownitems.Update).Name("rundown-items.update")
		route.Delete("/rundown-items/{item}", rundownitems.Destroy).Name("rundown-items.destroy")
		route.Post("/rundown-items/{item}/moves", rundownmoves.Store).Name("rundown-moves.store")
		route.Get("/todos", todos.Index).Name("todos.index")
		route.Get("/todos/create", todos.Create).Name("todos.create")
		route.Post("/todos", todos.Store).Name("todos.store")
		route.Get("/todos/{todo}", todos.Show).Name("todos.show")
		route.Get("/todos/{todo}/edit", todos.Edit).Name("todos.edit")
		route.Put("/todos/{todo}", todos.Update).Name("todos.update")
		route.Delete("/todos/{todo}", todos.Destroy).Name("todos.destroy")
		route.Post("/todos/{todo}/completions", todocompletions.Store).Name("todo-completions.store")
		route.Delete("/todos/{todo}/completions", todocompletions.Destroy).Name("todo-completions.destroy")
	})

	route.Get("/site", site.Show).Name("site.home")
	route.Get("/site/rundown", siterundown.Show).Name("site.rundown")

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}

func privatePages(r *web.Request, next web.Next) *web.Response {
	host := strings.ToLower(r.Hostname())
	address, _ := netip.ParseAddr(host)
	// Web Crypto is available only in secure browser contexts.
	if r.IsSecure() || host == "localhost" || strings.HasSuffix(host, ".localhost") || address.IsLoopback() {
		inertia.EncryptHistory(r)
	}
	return next(r).WithHeader("Cache-Control", "no-store")
}
