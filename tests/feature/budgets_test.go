package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/laraveltest"

	"app/tests"
)

func TestSeededMerdikaBudgetsAreSharedAndEditableByBothAccounts(t *testing.T) {
	client := tests.New(t, laraveltest.Env(map[string]string{
		"RABI_FALEH_PASSWORD":   "test-faleh-password",
		"RABI_MERDIKA_PASSWORD": "test-merdika-password",
	}))
	client.Seed().Seed().AssertDatabaseCount("budgets", 2).AssertDatabaseCount("budget_items", 49)
	client.Post("/admin/login", url.Values{
		"username": {"faleh"}, "password": {"test-faleh-password"},
	}).AssertRedirect("/admin/invitations")
	client.Get("/admin/rab").AssertOK().AssertInertia("Budgets/Index").
		AssertProp("budgets.0.name", "AriTiara Wedding Paket All In Platinum").
		AssertProp("budgets.0.category", "merdika").
		AssertProp("budgets.0.total", 27_500_000).
		AssertProp("budgets.1.name", "Catering Clarissa").
		AssertProp("totals.merdika", 27_500_000).
		AssertProp("totals.faleh", 0)

	client.Post("/admin/rab", url.Values{
		"name": {"Souvenir"}, "category": {"faleh"}, "quantity": {"300"}, "unit": {"pcs"}, "unit_price": {"5000"},
	}).AssertRedirectContains("/admin/rab/")
	budgetID, err := db.Table("budgets").WhereEq("name", "Souvenir").Value[int64](client.Context(), "id")
	if err != nil {
		t.Fatal(err)
	}
	path := fmt.Sprintf("/admin/rab/%d", budgetID)
	client.Post(path+"/items", url.Values{
		"section": {"Kemasan"}, "description": {"Pita"}, "quantity": {"2"}, "unit_price": {"10000"},
	}).AssertRedirect(path)
	client.From(path).Post(path+"/items", url.Values{
		"section": {""}, "quantity": {"-1"}, "unit_price": {"abc"},
	}).AssertRedirectBackWithErrors("section", "quantity", "unit_price")
	client.Get("/admin/rab?category=faleh").AssertInertia("Budgets/Index").
		AssertProp("budgets.0.total", 1_520_000).AssertPropMissing("budgets.1").
		AssertProp("totals.all", 29_020_000)

	client.Post("/admin/logout", nil)
	client.Post("/admin/login", url.Values{
		"username": {"merdika"}, "password": {"test-merdika-password"},
	}).AssertRedirect("/admin/invitations")
	client.Put(path, url.Values{
		"name": {"Souvenir Kipas"}, "category": {"faleh"}, "quantity": {"300"}, "unit": {"pcs"}, "unit_price": {"6000"},
	}).AssertRedirect(path)
	itemID, err := db.Table("budget_items").WhereEq("budget_id", budgetID).Value[int64](client.Context(), "id")
	if err != nil {
		t.Fatal(err)
	}
	client.Put(fmt.Sprintf("/admin/rab-items/%d", itemID), url.Values{
		"section": {"Kemasan"}, "subsection": {"Plastik"}, "quantity": {"3"}, "unit_price": {"10000"},
	}).AssertRedirect(path)
	client.Get(path).AssertInertia("Budgets/Show").
		AssertProp("budget.name", "Souvenir Kipas").
		AssertProp("items.0.subsection", "Plastik").
		AssertProp("items.0.description", nil).
		AssertProp("items.0.quantity", 3)
	client.Delete(fmt.Sprintf("/admin/rab-items/%d", itemID)).AssertRedirect(path)
	client.Delete(path).AssertRedirect("/admin/rab")
	client.AssertDatabaseMissing("budgets", db.Values{"id": budgetID})
}
