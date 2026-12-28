package feature_test

import (
	"fmt"
	"net/url"
	"testing"
	"time"

	"go.laravel.com/db"
	"go.laravel.com/laraveltest"

	"app/database/factories"
	"app/tests"
)

func TestInvitationDeletionsPageThroughResults(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	visitor := client.ActingAs(&user)
	stamp := time.Date(2026, 12, 1, 10, 0, 0, 0, time.UTC)
	var history []db.Values
	for i := 1; i <= 1000; i++ {
		category := "faleh"
		if i%2 == 0 {
			category = "merdika"
		}
		history = append(history, db.Values{
			"name": fmt.Sprintf("Tamu %04d", i), "category": category, "deleted_by": "faleh", "created_at": stamp,
		})
	}
	if err := db.Table("invitation_deletions").Insert(client.Context(), history...); err != nil {
		t.Fatal(err)
	}
	response := visitor.Get("/admin/invitation-deletions").AssertOK().Reload().AssertOK()
	if len(response.Body) > 20000 {
		t.Fatal("list response includes too many rows")
	}
	next := response.Prop[string]("next")
	if next == "" {
		t.Fatal("missing next page")
	}
	response.AssertProp("deletions.0.name", "Tamu 1000").AssertPropMissing("deletions.50")
	second := visitor.Get(next).AssertOK().AssertProp("deletions.0.name", "Tamu 0950")
	previous := second.Prop[string]("previous")
	if previous == "" {
		t.Fatal("missing previous page")
	}
	visitor.Get(previous).AssertOK().AssertProp("deletions.0.name", "Tamu 1000")
}

func TestInvitationsListReturnsAllMatchesWithoutPagination(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	visitor := client.ActingAs(&user)
	stamp := time.Date(2026, 12, 1, 10, 0, 0, 0, time.UTC)
	sub := "STIFAR"
	if err := db.Table("invitations").Insert(client.Context(),
		db.Values{"name": "Tamu A", "category": "merdika", "sub_category": sub, "created_at": stamp, "updated_at": stamp},
		db.Values{"name": "Tamu B", "category": "merdika", "sub_category": "SD", "created_at": stamp, "updated_at": stamp},
		db.Values{"name": "Tamu C", "category": "faleh", "sub_category": nil, "created_at": stamp, "updated_at": stamp},
	); err != nil {
		t.Fatal(err)
	}
	visitor.Get("/admin/invitations?category=merdika&sub_category=STIFAR").AssertOK().
		AssertInertia("Invitations/Index").
		AssertProp("invitations.0.name", "Tamu A").
		AssertProp("matched", 1).
		AssertProp("total", 3).
		AssertProp("sub_category", "STIFAR").
		AssertPropMissing("next").
		AssertPropMissing("invitations.1")
}

func TestInvitationSubCategoriesComeFromTheDatabase(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	visitor := client.ActingAs(&user)
	visitor.Get("/admin/invitations/create").AssertOK().AssertProp("sub_categories", []any{})
	store := func(name, sub string) {
		visitor.Post("/admin/invitations", url.Values{
			"name": {name}, "category": {"faleh"}, "sub_category": {sub},
		}).AssertRedirectContains("/admin/invitations/")
	}
	store("Tamu A", "RS")
	store("Tamu B", " rs ")
	store("Tamu C", "Kantor")
	store("Tamu D", "")
	client.AssertDatabaseHas("invitations", db.Values{"name": "Tamu B", "sub_category": "RS"})
	client.AssertDatabaseHas("invitations", db.Values{"name": "Tamu D", "sub_category": nil})
	visitor.Get("/admin/invitations?sub_category=RS").AssertOK().
		AssertProp("sub_categories", []any{"Kantor", "RS"}).
		AssertProp("sub_category", "RS").AssertProp("matched", 2)

	id, err := db.Table("invitations").WhereEq("name", "Tamu C").Value[int64](client.Context(), "id")
	if err != nil {
		t.Fatal(err)
	}
	path := fmt.Sprintf("/admin/invitations/%d", id)
	visitor.Get(path+"/edit").AssertOK().AssertProp("sub_categories", []any{"Kantor", "RS"})
	visitor.Put(path, url.Values{
		"name": {"Tamu C"}, "category": {"faleh"}, "sub_category": {"KANTOR"},
	}).AssertRedirect(path)
	client.AssertDatabaseHas("invitations", db.Values{"id": id, "sub_category": "KANTOR"})
}

func TestInvitationSubCategoryFilterFollowsCategory(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	visitor := client.ActingAs(&user)
	stamp := time.Date(2026, 12, 1, 10, 0, 0, 0, time.UTC)
	if err := db.Table("invitations").Insert(client.Context(),
		db.Values{"name": "Tamu A", "category": "faleh", "sub_category": "RS", "created_at": stamp, "updated_at": stamp},
		db.Values{"name": "Tamu B", "category": "merdika", "sub_category": "STIFAR", "created_at": stamp, "updated_at": stamp},
	); err != nil {
		t.Fatal(err)
	}
	visitor.Get("/admin/invitations").AssertOK().AssertProp("sub_categories", []any{"RS", "STIFAR"})
	visitor.Get("/admin/invitations?category=faleh").AssertOK().AssertProp("sub_categories", []any{"RS"})
	visitor.Get("/admin/invitations?category=merdika").AssertOK().AssertProp("sub_categories", []any{"STIFAR"})
	visitor.Get("/admin/invitations?category=faleh&sub_category=STIFAR").AssertOK().
		AssertProp("sub_category", "").AssertProp("invitations.0.name", "Tamu A").AssertProp("matched", 1)
}

func TestWeddingLogin(t *testing.T) {
	client := tests.New(t, laraveltest.Env(map[string]string{
		"RABI_FALEH_PASSWORD":   "test-faleh-password",
		"RABI_MERDIKA_PASSWORD": "test-merdika-password",
	}))
	client.Seed().Seed().AssertDatabaseCount("users", 2)

	client.Get("/admin").AssertRedirect("/admin/login")
	client.Get("/admin/login").AssertOK().AssertInertia("Auth/Login")
	client.From("/admin/login").Post("/admin/login", url.Values{
		"username": {"faleh"}, "password": {"wrong"},
	}).AssertRedirectBackWithErrors("username").AssertGuest()
	client.Post("/admin/login", url.Values{
		"username": {"faleh"}, "password": {"test-faleh-password"},
	}).AssertRedirect("/admin/invitations").AssertAuthenticated()
	client.Get("/admin/invitations").AssertOK().AssertInertia("Invitations/Index").AssertProp("invitations", []any{})
	client.Get("/admin/invitation-deletions").AssertInertia("Invitations/Deletions").AssertProp("deletions", []any{})
	client.Get("http://rabi.test/admin/invitations").AssertOK().
		AssertHeader("Cache-Control", "no-store").AssertDontSeeHTML(`"encryptHistory":true`)
	client.Get("https://rabi.test/admin/invitations").AssertOK().AssertSeeHTML(`"encryptHistory":true`)
	client.Post("/admin/logout", nil).AssertRedirect("/admin/login").AssertGuest()
	client.Get("/admin/invitation-deletions").AssertRedirect("/admin/login")
}

func TestBothAccountsManageInvitationsAndSeeWhoDeletedThem(t *testing.T) {
	client := tests.New(t, laraveltest.Env(map[string]string{
		"RABI_FALEH_PASSWORD":   "test-faleh-password",
		"RABI_MERDIKA_PASSWORD": "test-merdika-password",
	}))
	client.Seed()
	client.Post("/admin/login", url.Values{
		"username": {"faleh"}, "password": {"test-faleh-password"},
	}).AssertRedirect("/admin/invitations")
	client.Post("/admin/invitations", url.Values{
		"name": {"Tamu Faleh"}, "category": {"faleh"},
	}).AssertRedirectContains("/admin/invitations/")
	client.Post("/admin/invitations", url.Values{
		"name": {"Tamu Merdika"}, "category": {"merdika"},
		"phone": {"0812345678"}, "address": {"Jalan Melati"},
	}).AssertRedirectContains("/admin/invitations/")
	client.AssertDatabaseHas("invitations", db.Values{
		"name": "Tamu Faleh", "phone": nil, "address": nil,
	})
	client.Get("/admin/invitations?category=faleh").AssertInertia("Invitations/Index").
		AssertProp("invitations.0.name", "Tamu Faleh").AssertPropMissing("invitations.1")
	client.Get("/admin/invitations?category=merdika").AssertInertia("Invitations/Index").
		AssertProp("invitations.0.phone", "0812345678").
		AssertPropMissing("invitations.0.address").AssertPropMissing("invitations.1")
	client.Get("/admin/invitations?q=aleH").AssertInertia("Invitations/Index").
		AssertProp("invitations.0.name", "Tamu Faleh").AssertPropMissing("invitations.1").AssertProp("total", 2)
	client.Get("/admin/invitations?q=2345").AssertInertia("Invitations/Index").
		AssertProp("invitations.0.name", "Tamu Merdika").AssertPropMissing("invitations.1")
	client.Get("/admin/invitations?category=merdika&q=melati").AssertInertia("Invitations/Index").
		AssertProp("invitations.0.name", "Tamu Merdika").AssertPropMissing("invitations.0.address")
	client.Get("/admin/invitations?category=faleh&q=melati").AssertInertia("Invitations/Index").
		AssertProp("invitations", []any{}).AssertProp("total", 2)
	client.Get("/admin/invitations?q=%25").AssertInertia("Invitations/Index").AssertProp("invitations", []any{})
	inviteID, err := db.Table("invitations").WhereEq("name", "Tamu Merdika").Value[int64](client.Context(), "id")
	if err != nil {
		t.Fatal(err)
	}
	path := fmt.Sprintf("/admin/invitations/%d", inviteID)
	client.Get(path).AssertInertia("Invitations/Show").AssertProp("invitation.address", "Jalan Melati")
	client.Post("/admin/logout", nil).AssertRedirect("/admin/login")
	client.Post("/admin/login", url.Values{
		"username": {"merdika"}, "password": {"test-merdika-password"},
	}).AssertRedirect("/admin/invitations")
	client.Put(path, url.Values{
		"name": {"Tamu Pindah Kategori"}, "category": {"faleh"},
	}).AssertRedirect(path)
	client.Delete(path).AssertRedirect("/admin/invitations")
	client.Delete(path).AssertNotFound()
	client.AssertDatabaseMissing("invitations", db.Values{"id": inviteID})
	client.AssertDatabaseCount("invitation_deletions", 1)
	client.Get("/admin/invitation-deletions").AssertInertia("Invitations/Deletions").
		AssertProp("deletions.0.name", "Tamu Pindah Kategori").
		AssertProp("deletions.0.category", "faleh").
		AssertProp("deletions.0.deleted_by", "merdika")
}
