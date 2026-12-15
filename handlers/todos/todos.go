package todos

import (
	"time"

	"go.laravel.com/date"
	"go.laravel.com/head"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type todoForm struct {
	Title       string    `json:"title"`
	Description *string   `json:"description"`
	DueOn       date.Date `json:"due_on"`
}

func (f *todoForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required.Message("Isi judul tugas."), rule.Max(160).Message("Judul maksimal 160 karakter.")),
		rule.Field(&f.Description, rule.Max(20000).Message("Deskripsi maksimal 20.000 karakter.")),
		rule.Field(&f.DueOn, rule.Required.Message("Isi deadline.")).Invalid("Deadline tidak valid."),
	)
}

func Index(r *web.Request) *web.Response {
	items, err := model.Query[models.Todo]().OrderBy("done").OrderBy("due_on").OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	if items == nil {
		items = []models.Todo{}
	}
	today, err := todayInJakarta(r)
	if err != nil {
		return web.Fail(err)
	}
	head.Merge(r, head.Head{Title: "Todolist", TitleTemplate: "%s"})
	return inertia.Render("Todos/Index", inertia.Props{"todos": items, "today": today})
}

func Create(r *web.Request) *web.Response {
	head.Merge(r, head.Head{Title: "Tambah tugas", TitleTemplate: "%s"})
	return inertia.Render("Todos/Create", nil)
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[todoForm]()
	if err != nil {
		return web.Fail(err)
	}
	item := models.Todo{Title: form.Title, Description: form.Description, DueOn: form.DueOn}
	if err := model.Create(r, &item); err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("todos.show", "todo", item.ID)
}

func Show(r *web.Request) *web.Response {
	item, err := model.FromRoute[models.Todo](r, "todo")
	if err != nil {
		return web.Fail(err)
	}
	html, err := descriptionHTML(item.Description)
	if err != nil {
		return web.Fail(err)
	}
	today, err := todayInJakarta(r)
	if err != nil {
		return web.Fail(err)
	}
	head.Merge(r, head.Head{Title: item.Title, TitleTemplate: "%s"})
	return inertia.Render("Todos/Show", inertia.Props{
		"todo":             item,
		"description_html": html,
		"today":            today,
	})
}

func Edit(r *web.Request) *web.Response {
	item, err := model.FromRoute[models.Todo](r, "todo")
	if err != nil {
		return web.Fail(err)
	}
	head.Merge(r, head.Head{Title: "Ubah tugas", TitleTemplate: "%s"})
	return inertia.Render("Todos/Edit", inertia.Props{"todo": item})
}

func Update(r *web.Request) *web.Response {
	form, err := r.Validate[todoForm]()
	if err != nil {
		return web.Fail(err)
	}
	item, err := model.FromRoute[models.Todo](r, "todo")
	if err != nil {
		return web.Fail(err)
	}
	item.Title = form.Title
	item.Description = form.Description
	item.DueOn = form.DueOn
	if err := model.Save(r, &item); err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("todos.show", "todo", item.ID)
}

func Destroy(r *web.Request) *web.Response {
	item, err := model.FromRoute[models.Todo](r, "todo")
	if err != nil {
		return web.Fail(err)
	}
	if err := model.Delete(r, &item); err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("todos.index")
}

func todayInJakarta(r *web.Request) (string, error) {
	jakarta, err := time.LoadLocation("Asia/Jakarta")
	if err != nil {
		return "", err
	}
	return date.TodayIn(r, jakarta).String(), nil
}
