package invitations

import (
	"context"
	"strings"

	"go.laravel.com/db"
	"go.laravel.com/head"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type invitationSummary struct {
	ID       int64   `json:"id"`
	Name     string  `json:"name"`
	Category string  `json:"category"`
	Phone    *string `json:"phone"`
}

type filters struct {
	Category string `json:"category"`
	Search   string `json:"q"`
}

var escapeLike = strings.NewReplacer("!", "!!", "%", "!%", "_", "!_")

type invitationForm struct {
	Name     string  `json:"name"`
	Category string  `json:"category"`
	Phone    *string `json:"phone"`
	Address  *string `json:"address"`
}

func (f *invitationForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required.Message("Isi nama undangan."), rule.Max(150).Message("Nama maksimal 150 karakter.")),
		rule.Field(&f.Category, rule.Required.Message("Pilih kategori."),
			rule.In(models.InvitationCategoryFaleh, models.InvitationCategoryMerdika).Message("Pilih kategori Faleh atau Merdika.")),
		rule.Field(&f.Phone, rule.Max(40).Message("Nomor HP maksimal 40 karakter.")),
		rule.Field(&f.Address, rule.Max(2000).Message("Alamat maksimal 2.000 karakter.")),
	)
}

func Index(r *web.Request) *web.Response {
	filter, err := r.Query[filters]()
	if err != nil {
		return web.Fail(err)
	}
	all := db.Table("invitations")
	query := all.OrderByDesc("id")
	switch filter.Category {
	case models.InvitationCategoryFaleh, models.InvitationCategoryMerdika:
		query = query.WhereEq("category", filter.Category)
	default:
		filter.Category = ""
	}
	search := strings.TrimSpace(filter.Search)
	if search != "" {
		pattern := "%" + escapeLike.Replace(search) + "%"
		query = query.WhereRaw(`(LOWER(name) LIKE LOWER(?) ESCAPE '!' OR
			LOWER(phone) LIKE LOWER(?) ESCAPE '!' OR LOWER(address) LIKE LOWER(?) ESCAPE '!')`, pattern, pattern, pattern)
	}
	page := r.Page(50)
	list, err := query.Select("id", "name", "category", "phone").CursorPaginate[invitationSummary](r, page)
	if err != nil {
		return web.Fail(err)
	}
	if !page.Cursor.IsZero() && len(list.Items()) == 0 {
		url := *r.URL
		params := url.Query()
		params.Del("cursor")
		url.RawQuery = params.Encode()
		return web.Redirect(url.RequestURI())
	}
	list = list.WithQueryString()
	matched := len(list.Items())
	if !page.Cursor.IsZero() || list.HasMorePages() {
		matched, err = query.Count(r)
		if err != nil {
			return web.Fail(err)
		}
	}
	total := matched
	if filter.Category != "" || search != "" {
		total, err = all.Count(r)
		if err != nil {
			return web.Fail(err)
		}
	}
	head.Merge(r, head.Head{Title: "Daftar undangan", TitleTemplate: "%s"})
	return inertia.Render("Invitations/Index", inertia.Props{
		"invitations": list.Items(), "category": filter.Category, "search": search, "total": total, "matched": matched,
		"previous": list.PreviousPageURL(), "next": list.NextPageURL(),
	})
}

func Create(r *web.Request) *web.Response {
	head.Merge(r, head.Head{Title: "Tambah undangan", TitleTemplate: "%s"})
	return inertia.Render("Invitations/Create", nil)
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[invitationForm]()
	if err != nil {
		return web.Fail(err)
	}
	invitation := models.Invitation{Name: form.Name, Category: form.Category, Phone: form.Phone, Address: form.Address}
	if err := model.Create(r, &invitation); err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("invitations.show", "invitation", invitation.ID)
}

func Show(r *web.Request) *web.Response {
	invitation, err := model.FromRoute[models.Invitation](r, "invitation")
	if err != nil {
		return web.Fail(err)
	}
	head.Merge(r, head.Head{Title: invitation.Name, TitleTemplate: "%s"})
	return inertia.Render("Invitations/Show", inertia.Props{"invitation": invitation})
}

func Edit(r *web.Request) *web.Response {
	invitation, err := model.FromRoute[models.Invitation](r, "invitation")
	if err != nil {
		return web.Fail(err)
	}
	head.Merge(r, head.Head{Title: "Ubah undangan", TitleTemplate: "%s"})
	return inertia.Render("Invitations/Edit", inertia.Props{"invitation": invitation})
}

func Update(r *web.Request) *web.Response {
	form, err := r.Validate[invitationForm]()
	if err != nil {
		return web.Fail(err)
	}
	var id int64
	err = db.Transaction(r, func(ctx context.Context) error {
		invitation, err := model.Query[models.Invitation]().LockForUpdate().FromRoute(r.WithContext(ctx), "invitation")
		if err != nil {
			return err
		}
		id = invitation.ID
		invitation.Name = form.Name
		invitation.Category = form.Category
		invitation.Phone = form.Phone
		invitation.Address = form.Address
		return model.Save(ctx, &invitation)
	})
	if err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("invitations.show", "invitation", id)
}

func Destroy(r *web.Request) *web.Response {
	user := models.CurrentUser(r)
	actor := user.Name
	if user.Username != nil {
		actor = *user.Username
	}
	err := db.Transaction(r, func(ctx context.Context) error {
		invitation, err := model.Query[models.Invitation]().LockForUpdate().FromRoute(r.WithContext(ctx), "invitation")
		if err != nil {
			return err
		}
		if err := model.Delete(ctx, &invitation); err != nil {
			return err
		}
		return model.Create(ctx, &models.InvitationDeletion{
			Name: invitation.Name, Category: invitation.Category, DeletedBy: actor,
		})
	})
	if err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("invitations.index")
}
