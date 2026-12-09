package login

import (
	"go.laravel.com/auth"
	"go.laravel.com/head"
	"go.laravel.com/inertia"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type credentials struct {
	Username string `json:"username" transform:"lowercase"`
	Password string `json:"password"`
}

func (f *credentials) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Username, rule.Required.Message("Isi username."), rule.Max(255)),
		rule.Field(&f.Password, rule.Required.Message("Isi kata sandi.")),
	)
}

func Create(r *web.Request) *web.Response {
	head.Merge(r, head.Head{Title: "Masuk", TitleTemplate: "%s"})
	return inertia.Render("Auth/Login", nil)
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[credentials]()
	if err != nil {
		return web.Fail(err)
	}
	user, err := auth.Validate[models.User](r, form.Username, form.Password)
	if err != nil {
		return web.Fail(err)
	}
	if user == nil {
		return web.Invalid("username", "Username atau kata sandi salah.")
	}
	if err := auth.Login(r, user, false); err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("invitations.index")
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Logout(r); err != nil {
		return web.Fail(err)
	}
	inertia.ClearHistory(r)
	return web.RedirectRoute("login")
}
