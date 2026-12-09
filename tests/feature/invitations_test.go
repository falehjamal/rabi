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

func TestGuestListsStayBoundedAndPageThroughResults(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	visitor := client.ActingAs(&user)
	stamp := time.Date(2026, 12, 1, 10, 0, 0, 0, time.UTC)
	var guests, history []db.Values
	for i := 1; i <= 1000; i++ {
		name := fmt.Sprintf("Tamu %04d", i)
		category := "faleh"
		if i%2 == 0 {
			category = "merdika"
		}
		guests = append(guests, db.Values{"name": name, "category": category, "created_at": stamp, "updated_at": stamp})
		history = append(history, db.Values{"name": name, "category": category, "deleted_by": "faleh", "created_at": stamp})
	}
	if err := db.Table("invitations").Insert(client.Context(), guests...); err != nil {
		t.Fatal(err)
	}
	if err := db.Table("invitation_deletions").Insert(client.Context(), history...); err != nil {
		t.Fatal(err)
	}
	for _, list := range []struct{ path, prop, first, after string }{
		{"/invitations", "invitations", "Tamu 1000", "Tamu 0950"},
		{"/invitation-deletions", "deletions", "Tamu 1000", "Tamu 0950"},
		{"/invitations?q=Tamu&category=faleh", "invitations", "Tamu 0999", "Tamu 0899"},
	} {
		t.Run(list.path, func(t *testing.T) {
			response := visitor.Get(list.path).AssertOK().Reload().AssertOK()
			t.Logf("Inertia response: %d bytes", len(response.Body))
			if len(response.Body) > 20000 {
				t.Fatal("list response includes too many rows")
			}
			next := response.Prop[string]("next")
			if next == "" {
				t.Fatal("missing next page")
			}
			response.AssertProp(list.prop+".0.name", list.first).AssertPropMissing(list.prop + ".50")
			second := visitor.Get(next).AssertOK().AssertProp(list.prop+".0.name", list.after)
			previous := second.Prop[string]("previous")
			if previous == "" {
				t.Fatal("missing previous page")
			}
			visitor.Get(previous).AssertOK().AssertProp(list.prop+".0.name", list.first)
			if list.path == "/invitations?q=Tamu&category=faleh" {
				second.AssertProp("matched", 500).AssertProp("total", 1000).AssertProp("search", "Tamu")
			}
		})
	}
}

func TestWeddingLogin(t *testing.T) {
	client := tests.New(t, laraveltest.Env(map[string]string{
		"RABI_FALEH_PASSWORD":   "test-faleh-password",
		"RABI_MERDIKA_PASSWORD": "test-merdika-password",
	}))
	client.Seed().Seed().AssertDatabaseCount("users", 2)

	client.Get("/").AssertRedirect("/login")
	client.Get("/login").AssertOK().AssertInertia("Auth/Login")
	client.From("/login").Post("/login", url.Values{
		"username": {"faleh"}, "password": {"wrong"},
	}).AssertRedirectBackWithErrors("username").AssertGuest()
	client.Post("/login", url.Values{
		"username": {"faleh"}, "password": {"test-faleh-password"},
	}).AssertRedirect("/invitations").AssertAuthenticated()
	client.Get("/invitations").AssertOK().AssertInertia("Invitations/Index").AssertProp("invitations", []any{})
	client.Get("/invitation-deletions").AssertInertia("Invitations/Deletions").AssertProp("deletions", []any{})
	client.Get("http://rabi.test/invitations").AssertOK().
		AssertHeader("Cache-Control", "no-store").AssertDontSeeHTML(`"encryptHistory":true`)
	client.Get("https://rabi.test/invitations").AssertOK().AssertSeeHTML(`"encryptHistory":true`)
	client.Post("/logout", nil).AssertRedirect("/login").AssertGuest()
	client.Get("/invitation-deletions").AssertRedirect("/login")
}

func TestBothAccountsManageInvitationsAndSeeWhoDeletedThem(t *testing.T) {
	client := tests.New(t, laraveltest.Env(map[string]string{
		"RABI_FALEH_PASSWORD":   "test-faleh-password",
		"RABI_MERDIKA_PASSWORD": "test-merdika-password",
	}))
	client.Seed()
	client.Post("/login", url.Values{
		"username": {"faleh"}, "password": {"test-faleh-password"},
	}).AssertRedirect("/invitations")
	client.Post("/invitations", url.Values{
		"name": {"Tamu Faleh"}, "category": {"faleh"},
	}).AssertRedirectContains("/invitations/")
	client.Post("/invitations", url.Values{
		"name": {"Tamu Merdika"}, "category": {"merdika"},
		"phone": {"0812345678"}, "address": {"Jalan Melati"},
	}).AssertRedirectContains("/invitations/")
	client.AssertDatabaseHas("invitations", db.Values{
		"name": "Tamu Faleh", "phone": nil, "address": nil,
	})
	client.Get("/invitations?category=faleh").AssertInertia("Invitations/Index").
		AssertProp("invitations.0.name", "Tamu Faleh").AssertPropMissing("invitations.1")
	client.Get("/invitations?category=merdika").AssertInertia("Invitations/Index").
		AssertProp("invitations.0.phone", "0812345678").
		AssertPropMissing("invitations.0.address").AssertPropMissing("invitations.1")
	client.Get("/invitations?q=aleH").AssertInertia("Invitations/Index").
		AssertProp("invitations.0.name", "Tamu Faleh").AssertPropMissing("invitations.1").AssertProp("total", 2)
	client.Get("/invitations?q=2345").AssertInertia("Invitations/Index").
		AssertProp("invitations.0.name", "Tamu Merdika").AssertPropMissing("invitations.1")
	client.Get("/invitations?category=merdika&q=melati").AssertInertia("Invitations/Index").
		AssertProp("invitations.0.name", "Tamu Merdika").AssertPropMissing("invitations.0.address")
	client.Get("/invitations?category=faleh&q=melati").AssertInertia("Invitations/Index").
		AssertProp("invitations", []any{}).AssertProp("total", 2)
	client.Get("/invitations?q=%25").AssertInertia("Invitations/Index").AssertProp("invitations", []any{})
	inviteID, err := db.Table("invitations").WhereEq("name", "Tamu Merdika").Value[int64](client.Context(), "id")
	if err != nil {
		t.Fatal(err)
	}
	path := fmt.Sprintf("/invitations/%d", inviteID)
	client.Get(path).AssertInertia("Invitations/Show").AssertProp("invitation.address", "Jalan Melati")
	client.Post("/logout", nil).AssertRedirect("/login")
	client.Post("/login", url.Values{
		"username": {"merdika"}, "password": {"test-merdika-password"},
	}).AssertRedirect("/invitations")
	client.Put(path, url.Values{
		"name": {"Tamu Pindah Kategori"}, "category": {"faleh"},
	}).AssertRedirect(path)
	client.Delete(path).AssertRedirect("/invitations")
	client.Delete(path).AssertNotFound()
	client.AssertDatabaseMissing("invitations", db.Values{"id": inviteID})
	client.AssertDatabaseCount("invitation_deletions", 1)
	client.Get("/invitation-deletions").AssertInertia("Invitations/Deletions").
		AssertProp("deletions.0.name", "Tamu Pindah Kategori").
		AssertProp("deletions.0.category", "faleh").
		AssertProp("deletions.0.deleted_by", "merdika")
}
