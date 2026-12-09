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
		route.Get("/rundown", func(r *web.Request) *web.Response {
			head.Merge(r, head.Head{Title: "Rundown", TitleTemplate: "%s"})
			return inertia.Render("Wedding/Placeholder", inertia.Props{"section": "rundown"})
		}).Name("rundown.index")
	})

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
