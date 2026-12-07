package services

import (
	"context"

	laravel "go.laravel.com"
	"go.laravel.com/config"
)

type Services struct {
	FalehPassword   string
	MerdikaPassword string
}

func New(env *config.Env, app *laravel.App) Services {
	return Services{
		FalehPassword:   env.String("RABI_FALEH_PASSWORD", ""),
		MerdikaPassword: env.String("RABI_MERDIKA_PASSWORD", ""),
	}
}

func From(ctx context.Context) *Services {
	return laravel.ServicesOf[*Services](ctx)
}
