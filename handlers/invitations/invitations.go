package invitations

import (
	"context"
	"slices"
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
	ID          int64   `json:"id"`
	Name        string  `json:"name"`
	Category    string  `json:"category"`
	SubCategory *string `json:"sub_category"`
	Phone       *string `json:"phone"`
}

type filters struct {
	Category    string `json:"category"`
	SubCategory string `json:"sub_category"`
	Search      string `json:"q"`
}

var escapeLike = strings.NewReplacer("!", "!!", "%", "!%", "_", "!_")

type invitationForm struct {
	Name        string  `json:"name"`
	Category    string  `json:"category"`
	SubCategory *string `json:"sub_category"`
	Phone       *string `json:"phone"`
	Address     *string `json:"address"`
}

func (f *invitationForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required.Message("Isi nama undangan."), rule.Max(150).Message("Nama maksimal 150 karakter.")),
		rule.Field(&f.Category, rule.Required.Message("Pilih kategori."),
			rule.In(models.InvitationCategoryFaleh, models.InvitationCategoryMerdika).Message("Pilih kategori Faleh atau Merdika.")),
		rule.Field(&f.SubCategory, rule.Max(40).Message("Sub kategori maksimal 40 karakter.")),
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
	scope := all
	switch filter.Category {
	case models.InvitationCategoryFaleh, models.InvitationCategoryMerdika:
		scope = all.WhereEq("category", filter.Category)
	default:
		filter.Category = ""
	}
	subCategories, err := usedSubCategories(r, scope)
	if err != nil {
		return web.Fail(err)
	}
	query := scope.OrderByDesc("id")
	if slices.Contains(subCategories, filter.SubCategory) {
		query = query.WhereEq("sub_category", filter.SubCategory)
	} else {
		filter.SubCategory = ""
	}
	search := strings.TrimSpace(filter.Search)
	if search != "" {
		pattern := "%" + escapeLike.Replace(search) + "%"
		query = query.WhereRaw(`(LOWER(name) LIKE LOWER(?) ESCAPE '!' OR
			LOWER(phone) LIKE LOWER(?) ESCAPE '!' OR LOWER(address) LIKE LOWER(?) ESCAPE '!' OR
			LOWER(sub_category) LIKE LOWER(?) ESCAPE '!')`, pattern, pattern, pattern, pattern)
	}
	invitations, err := query.Select("id", "name", "category", "sub_category", "phone").Get[invitationSummary](r)
	if err != nil {
		return web.Fail(err)
	}
	matched := len(invitations)
	total := matched
	if filter.Category != "" || filter.SubCategory != "" || search != "" {
		total, err = all.Count(r)
		if err != nil {
			return web.Fail(err)
		}
	}
	head.Merge(r, head.Head{Title: "Daftar undangan", TitleTemplate: "%s"})
	return inertia.Render("Invitations/Index", inertia.Props{
		"invitations": invitations, "category": filter.Category, "sub_category": filter.SubCategory,
		"search": search, "total": total, "matched": matched, "sub_categories": subCategories,
	})
}

func Create(r *web.Request) *web.Response {
	subCategories, err := usedSubCategories(r, db.Table("invitations"))
	if err != nil {
		return web.Fail(err)
	}
	head.Merge(r, head.Head{Title: "Tambah undangan", TitleTemplate: "%s"})
	return inertia.Render("Invitations/Create", inertia.Props{"sub_categories": subCategories})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[invitationForm]()
	if err != nil {
		return web.Fail(err)
	}
	subCategory, err := matchSubCategory(r, form.SubCategory, 0)
	if err != nil {
		return web.Fail(err)
	}
	invitation := models.Invitation{
		Name: form.Name, Category: form.Category, SubCategory: subCategory,
		Phone: form.Phone, Address: form.Address,
	}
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
	subCategories, err := usedSubCategories(r, db.Table("invitations"))
	if err != nil {
		return web.Fail(err)
	}
	head.Merge(r, head.Head{Title: "Ubah undangan", TitleTemplate: "%s"})
	return inertia.Render("Invitations/Edit", inertia.Props{
		"invitation": invitation, "sub_categories": subCategories,
	})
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
		subCategory, err := matchSubCategory(ctx, form.SubCategory, id)
		if err != nil {
			return err
		}
		invitation.Name = form.Name
		invitation.Category = form.Category
		invitation.SubCategory = subCategory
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

func usedSubCategories(ctx context.Context, invitations *db.Query) ([]string, error) {
	return invitations.WhereNe("sub_category", "").Distinct().OrderBy("sub_category").Pluck[string](ctx, "sub_category")
}

// The edited invitation is excluded so its own spelling can still be corrected.
func matchSubCategory(ctx context.Context, value *string, exceptID int64) (*string, error) {
	value = emptyToNil(value)
	if value == nil {
		return nil, nil
	}
	used, err := usedSubCategories(ctx, db.Table("invitations").WhereNe("id", exceptID))
	if err != nil || slices.Contains(used, *value) {
		return value, err
	}
	for _, existing := range used {
		if strings.EqualFold(existing, *value) {
			return &existing, nil
		}
	}
	return value, nil
}

func emptyToNil(value *string) *string {
	if value == nil {
		return nil
	}
	trimmed := strings.TrimSpace(*value)
	if trimmed == "" {
		return nil
	}
	return &trimmed
}
