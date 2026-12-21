package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "0001_01_01_000000_create_users_table", Run: createUsersTable},
	{Name: "0001_01_01_000001_create_cache_table", Run: createCacheTable},
	{Name: "0001_01_01_000002_create_jobs_table", Run: createJobsTable},
	{Name: "2026_12_07_000000_add_username_to_users", Run: addUsernameToUsers},
	{Name: "2026_12_07_000001_create_invitations_table", Run: createInvitationsTable},
	{Name: "2026_12_07_000002_create_invitation_deletions_table", Run: createInvitationDeletionsTable},
	{Name: "2026_12_11_000000_create_rundown_pages_table", Run: createRundownPagesTable},
	{Name: "2026_12_11_000001_create_rundown_items_table", Run: createRundownItemsTable},
	{Name: "2026_12_15_000000_create_todos_table", Run: createTodosTable},
	{Name: "2026_12_15_000001_add_description_to_todos", Run: addDescriptionToTodos},
	{Name: "2026_12_18_000000_add_sub_category_to_invitations", Run: addSubCategoryToInvitations},
	{Name: "2026_12_21_000000_create_budgets_table", Run: createBudgetsTable},
	{Name: "2026_12_21_000001_create_budget_items_table", Run: createBudgetItemsTable},
}
