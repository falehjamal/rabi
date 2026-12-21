package seeders

import (
	"context"
	"fmt"

	laravel "go.laravel.com"
	"go.laravel.com/db"
	"go.laravel.com/hash"
	"go.laravel.com/model"

	"app/models"
	"app/services"
)

var All = []laravel.Seeder{
	{Name: "database", Run: database},
}

func database(ctx context.Context) error {
	settings := services.From(ctx)
	accounts := []struct {
		name, username, setting, password string
	}{
		{"Faleh", "faleh", "RABI_FALEH_PASSWORD", settings.FalehPassword},
		{"Merdika", "merdika", "RABI_MERDIKA_PASSWORD", settings.MerdikaPassword},
	}
	for _, account := range accounts {
		exists, err := model.Query[models.User]().WhereEq("username", account.username).Exists(ctx)
		if err != nil {
			return err
		}
		if exists {
			continue
		}
		if account.password == "" {
			return fmt.Errorf("isi %s untuk membuat akun %s", account.setting, account.username)
		}
		password, err := hash.Make(ctx, account.password)
		if err != nil {
			return fmt.Errorf("hash kata sandi akun %s: %w", account.username, err)
		}
		if _, _, err := model.FirstOrCreate[models.User](ctx,
			db.Values{"username": account.username},
			db.Values{"name": account.name, "email": account.username + "@example.invalid", "password": password},
		); err != nil {
			return err
		}
	}

	if err := seedRundown(ctx); err != nil {
		return err
	}
	return seedMerdikaBudgets(ctx)
}

func seedRundown(ctx context.Context) error {
	exists, err := model.Query[models.RundownPage]().Exists(ctx)
	if err != nil {
		return err
	}
	if !exists {
		page := models.RundownPage{
			Names:        "Faleh & Merdika",
			DateLabel:    "Senin, 10 Mei 2027",
			AkadPlace:    "Rumah Mempelai Wanita",
			ResepsiPlace: "Gedung IPHI Kabupaten Pati",
			CreditLabel:  "MUA",
			CreditName:   "Aritiara Wedding",
		}
		if err := model.Create(ctx, &page); err != nil {
			return err
		}
	}
	hasItems, err := model.Query[models.RundownItem]().Exists(ctx)
	if err != nil {
		return err
	}
	if hasItems {
		return nil
	}
	items := []models.RundownItem{
		{TimeLabel: "06.30 WIB", Title: "Kedatangan Mempelai Pria", Position: 1},
		{TimeLabel: "07.00 WIB", Title: "Lamaran & penyerahan seserahan", Position: 2},
		{TimeLabel: "08.00 WIB", Title: "Akad nikah", Position: 3},
		{TimeLabel: "09.00 WIB", Title: "Sungkeman & foto keluarga", Position: 4},
		{TimeLabel: "10.00 WIB", Title: "Ganti busana & persiapan ke gedung", Position: 5},
		{TimeLabel: "11.30 WIB", Title: "Panggih & prosesi adat", Position: 6},
		{TimeLabel: "13.00-15.00 WIB", Title: "Resepsi", Position: 7},
		{TimeLabel: "15.00 WIB", Title: "Foto bersama & penutupan", Position: 8},
	}
	return model.CreateMany(ctx, items)
}
