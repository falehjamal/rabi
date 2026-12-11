package rundownpages

import (
	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type pageForm struct {
	Names        string `json:"names"`
	DateLabel    string `json:"date_label"`
	AkadPlace    string `json:"akad_place"`
	ResepsiPlace string `json:"resepsi_place"`
	CreditLabel  string `json:"credit_label"`
	CreditName   string `json:"credit_name"`
}

func (f *pageForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Names, rule.Required.Message("Isi nama pasangan."), rule.Max(120).Message("Nama pasangan maksimal 120 karakter.")),
		rule.Field(&f.DateLabel, rule.Required.Message("Isi tanggal."), rule.Max(80).Message("Tanggal maksimal 80 karakter.")),
		rule.Field(&f.AkadPlace, rule.Required.Message("Isi tempat akad."), rule.Max(160).Message("Tempat akad maksimal 160 karakter.")),
		rule.Field(&f.ResepsiPlace, rule.Required.Message("Isi tempat resepsi."), rule.Max(160).Message("Tempat resepsi maksimal 160 karakter.")),
		rule.Field(&f.CreditLabel, rule.Max(40).Message("Peran penutup maksimal 40 karakter.")),
		rule.Field(&f.CreditName, rule.Max(80).Message("Nama penutup maksimal 80 karakter.")),
	)
}

func Update(r *web.Request) *web.Response {
	form, err := r.Validate[pageForm]()
	if err != nil {
		return web.Fail(err)
	}
	page, err := model.Query[models.RundownPage]().OrderBy("id").First(r)
	if db.IsNotFound(err) {
		page = models.RundownPage{}
		err = nil
	}
	if err != nil {
		return web.Fail(err)
	}
	page.Names = form.Names
	page.DateLabel = form.DateLabel
	page.AkadPlace = form.AkadPlace
	page.ResepsiPlace = form.ResepsiPlace
	page.CreditLabel = form.CreditLabel
	page.CreditName = form.CreditName
	if page.ID == 0 {
		err = model.Create(r, &page)
	} else {
		err = model.Save(r, &page)
	}
	if err != nil {
		return web.Fail(err)
	}
	return web.RedirectRoute("rundown.index")
}
