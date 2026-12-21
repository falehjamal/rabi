package budgets

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/head"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type budgetSummary struct {
	ID        int64  `json:"id"`
	Name      string `json:"name"`
	Category  string `json:"category"`
	ItemCount int    `json:"item_count"`
	Total     int64  `json:"total"`
}

type totals struct {
	All     int64 `json:"all"`
	Faleh   int64 `json:"faleh"`
	Merdika int64 `json:"merdika"`
}

type filters struct {
	Category string `json:"category"`
}

type budgetForm struct {
	Name      string `json:"name"`
	Category  string `json:"category"`
	Quantity  int64  `json:"quantity"`
	Unit      string `json:"unit"`
	UnitPrice int64  `json:"unit_price"`
}

func (f *budgetForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required.Message("Isi nama vendor atau pos."), rule.Max(160).Message("Nama maksimal 160 karakter.")),
		rule.Field(&f.Category, rule.Required.Message("Pilih kategori."),
			rule.In(models.InvitationCategoryFaleh, models.InvitationCategoryMerdika).Message("Pilih kategori Faleh atau Merdika.")),
		rule.Field(&f.Quantity, rule.Required.Message("Isi jumlah."), rule.Min(0).Message("Jumlah tidak boleh negatif."),
			rule.Max(1_000_000).Message("Jumlah terlalu besar.")).Invalid("Jumlah harus angka bulat."),
		rule.Field(&f.Unit, rule.Required.Message("Isi satuan, misalnya paket atau porsi."), rule.Max(20).Message("Satuan maksimal 20 karakter.")),
		rule.Field(&f.UnitPrice, rule.Required.Message("Isi harga."), rule.Min(0).Message("Harga tidak boleh negatif."),
			rule.Max(100_000_000_000).Message("Harga terlalu besar.")).Invalid("Harga harus angka bulat."),
	)
}

func Index(r *web.Request) *web.Response {
	filter, err := r.Query[filters]()
	if err != nil {
		return web.Fail(err)
	}
	if filter.Category != models.InvitationCategoryFaleh && filter.Category != models.InvitationCategoryMerdika {
		filter.Category = ""
	}
	budgets, err := model.Query[models.Budget]().OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	items, err := model.Query[models.BudgetItem]().Get(r)
	if err != nil {
		return web.Fail(err)
	}
	itemTotals := map[int64]int64{}
	itemCounts := map[int64]int{}
	for _, item := range items {
		itemTotals[item.BudgetID] += item.Total()
		itemCounts[item.BudgetID]++
	}
	var sum totals
	summaries := []budgetSummary{}
	for _, budget := range budgets {
		total := budget.BaseTotal() + itemTotals[budget.ID]
		sum.All += total
		if budget.Category == models.InvitationCategoryFaleh {
			sum.Faleh += total
		} else {
			sum.Merdika += total
		}
		if filter.Category != "" && budget.Category != filter.Category {
			continue
		}
		summaries = append(summaries, budgetSummary{
			ID: budget.ID, Name: budget.Name, Category: budget.Category,
			ItemCount: itemCounts[budget.ID], Total: total,
		})
	}
	head.Merge(r, head.Head{Title: "RAB", TitleTemplate: "%s"})
	return inertia.Render("Budgets/Index", inertia.Props{
		"budgets": summaries, "category": filter.Category, "totals": sum,
	})
}

func Create(r *web.Request) *web.Response {
	head.Merge(r, head.Head{Title: "Tambah pos RAB", TitleTemplate: "%s"})
	return inertia.Render("Budgets/Create", nil)
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[budgetForm]()
	if err != nil {
		return web.Fail(err)
	}
	budget := models.Budget{
		Name: form.Name, Category: form.Category, Quantity: form.Quantity, Unit: form.Unit, UnitPrice: form.UnitPrice,
	}
	if err := model.Create(r, &budget); err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("rab.show", "budget", budget.ID)
}

func Show(r *web.Request) *web.Response {
	budget, err := model.FromRoute[models.Budget](r, "budget")
	if err != nil {
		return web.Fail(err)
	}
	items, err := model.Query[models.BudgetItem]().WhereEq("budget_id", budget.ID).OrderBy("position").OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	if items == nil {
		items = []models.BudgetItem{}
	}
	head.Merge(r, head.Head{Title: budget.Name, TitleTemplate: "%s"})
	return inertia.Render("Budgets/Show", inertia.Props{"budget": budget, "items": items})
}

func Edit(r *web.Request) *web.Response {
	budget, err := model.FromRoute[models.Budget](r, "budget")
	if err != nil {
		return web.Fail(err)
	}
	head.Merge(r, head.Head{Title: "Ubah pos RAB", TitleTemplate: "%s"})
	return inertia.Render("Budgets/Edit", inertia.Props{"budget": budget})
}

func Update(r *web.Request) *web.Response {
	form, err := r.Validate[budgetForm]()
	if err != nil {
		return web.Fail(err)
	}
	var id int64
	err = db.Transaction(r, func(ctx context.Context) error {
		budget, err := model.Query[models.Budget]().LockForUpdate().FromRoute(r.WithContext(ctx), "budget")
		if err != nil {
			return err
		}
		id = budget.ID
		budget.Name = form.Name
		budget.Category = form.Category
		budget.Quantity = form.Quantity
		budget.Unit = form.Unit
		budget.UnitPrice = form.UnitPrice
		return model.Save(ctx, &budget)
	})
	if err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("rab.show", "budget", id)
}

func Destroy(r *web.Request) *web.Response {
	budget, err := model.FromRoute[models.Budget](r, "budget")
	if err != nil {
		return web.Fail(err)
	}
	if err := model.Delete(r, &budget); err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("rab.index")
}
