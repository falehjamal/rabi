package invitationdeletions

import (
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	deletions, err := model.Query[models.InvitationDeletion]().OrderByDesc("created_at").OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("Invitations/Deletions", inertia.Props{"deletions": deletions})
}
