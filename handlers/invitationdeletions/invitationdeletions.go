package invitationdeletions

import (
	"go.laravel.com/head"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	page := r.Page(50)
	deletions, err := model.Query[models.InvitationDeletion]().OrderByDesc("created_at").OrderByDesc("id").CursorPaginate(r, page)
	if err != nil {
		return web.Fail(err)
	}
	if !page.Cursor.IsZero() && len(deletions.Items()) == 0 {
		return web.RedirectRoute("invitation-deletions.index")
	}
	head.Merge(r, head.Head{Title: "Riwayat hapus", TitleTemplate: "%s"})
	return inertia.Render("Invitations/Deletions", inertia.Props{
		"deletions": deletions.Items(), "previous": deletions.PreviousPageURL(), "next": deletions.NextPageURL(),
	})
}
