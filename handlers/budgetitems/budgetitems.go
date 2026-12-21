package budgetitems

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type itemForm struct {
	Section     string  `json:"section"`
	Subsection  *string `json:"subsection"`
	Description *string `json:"description"`
	Quantity    int64   `json:"quantity"`
	UnitPrice   int64   `json:"unit_price"`
}

func (f *itemForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Section, rule.Required.Message("Isi kelompok."), rule.Max(120).Message("Kelompok maksimal 120 karakter.")),
		rule.Field(&f.Subsection, rule.Max(120).Message("Sub kelompok maksimal 120 karakter.")),
		rule.Field(&f.Description, rule.Max(160).Message("Keterangan maksimal 160 karakter.")),
		rule.Field(&f.Quantity, rule.Required.Message("Isi jumlah."), rule.Min(0).Message("Jumlah tidak boleh negatif."),
			rule.Max(1_000_000).Message("Jumlah terlalu besar.")).Invalid("Jumlah harus angka bulat."),
		rule.Field(&f.UnitPrice, rule.Required.Message("Isi harga."), rule.Min(0).Message("Harga tidak boleh negatif."),
			rule.Max(100_000_000_000).Message("Harga terlalu besar.")).Invalid("Harga harus angka bulat."),
	)
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[itemForm]()
	if err != nil {
		return web.Fail(err)
	}
	budget, err := model.FromRoute[models.Budget](r, "budget")
	if err != nil {
		return web.Fail(err)
	}
	position, err := nextPosition(r, budget.ID)
	if err != nil {
		return web.Fail(err)
	}
	item := models.BudgetItem{
		BudgetID: budget.ID, Section: form.Section, Subsection: form.Subsection, Description: form.Description,
		Quantity: form.Quantity, UnitPrice: form.UnitPrice, Position: position,
	}
	if err := model.Create(r, &item); err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("rab.show", "budget", budget.ID)
}

func Update(r *web.Request) *web.Response {
	form, err := r.Validate[itemForm]()
	if err != nil {
		return web.Fail(err)
	}
	item, err := model.FromRoute[models.BudgetItem](r, "item")
	if err != nil {
		return web.Fail(err)
	}
	item.Section = form.Section
	item.Subsection = form.Subsection
	item.Description = form.Description
	item.Quantity = form.Quantity
	item.UnitPrice = form.UnitPrice
	if err := model.Save(r, &item); err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("rab.show", "budget", item.BudgetID)
}

func Destroy(r *web.Request) *web.Response {
	item, err := model.FromRoute[models.BudgetItem](r, "item")
	if err != nil {
		return web.Fail(err)
	}
	if err := model.Delete(r, &item); err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("rab.show", "budget", item.BudgetID)
}

func nextPosition(ctx context.Context, budgetID int64) (int64, error) {
	last, err := model.Query[models.BudgetItem]().WhereEq("budget_id", budgetID).OrderByDesc("position").OrderByDesc("id").First(ctx)
	if db.IsNotFound(err) {
		return 1, nil
	}
	if err != nil {
		return 0, err
	}
	return last.Position + 1, nil
}
