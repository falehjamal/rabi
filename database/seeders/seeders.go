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

	return nil
}
