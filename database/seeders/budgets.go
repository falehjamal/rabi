package seeders

import (
	"context"

	"go.laravel.com/model"

	"app/models"
)

// Data RAB Merdika. Nama orang diganti label umum karena repo ini publik.
func seedMerdikaBudgets(ctx context.Context) error {
	budgets := []struct {
		budget models.Budget
		items  []models.BudgetItem
	}{
		{models.Budget{Name: "AriTiara Wedding Paket All In Platinum", Category: models.InvitationCategoryMerdika, Quantity: 1, Unit: "paket", UnitPrice: 25500000}, []models.BudgetItem{
			{Section: "RIAS", Subsection: new("PENERIMA TAMU"), Description: new("PENERIMA TAMU 1"), Quantity: 1, UnitPrice: 200000},
			{Section: "RIAS", Subsection: new("PENERIMA TAMU"), Description: new("PENERIMA TAMU 2"), Quantity: 1, UnitPrice: 200000},
			{Section: "RIAS", Subsection: new("PENERIMA TAMU"), Description: new("PENERIMA TAMU 3"), Quantity: 1, UnitPrice: 200000},
			{Section: "RIAS", Subsection: new("PENERIMA TAMU"), Description: new("PENERIMA TAMU 4"), Quantity: 1, UnitPrice: 200000},
			{Section: "RIAS", Subsection: new("KELUARGA INTI"), Description: new("KELUARGA INTI 1"), Quantity: 1, UnitPrice: 200000},
			{Section: "RIAS", Subsection: new("KELUARGA INTI"), Description: new("KELUARGA INTI 2"), Quantity: 1, UnitPrice: 200000},
			{Section: "RIAS", Subsection: new("KELUARGA INTI"), Description: new("KELUARGA INTI 3"), Quantity: 1, UnitPrice: 200000},
			{Section: "RIAS", Subsection: new("KELUARGA INTI"), Description: new("KELUARGA INTI 4"), Quantity: 1, UnitPrice: 200000},
			{Section: "RIAS", Subsection: new("PAGER AYU / DOMAS"), Description: new("PAGER AYU / DOMAS 1"), Quantity: 1, UnitPrice: 200000},
			{Section: "RIAS", Subsection: new("PAGER AYU / DOMAS"), Description: new("PAGER AYU / DOMAS 2"), Quantity: 1, UnitPrice: 200000},
			{Section: "RIAS", Subsection: new("MANGGOLO"), Description: new("MANGGOLO 1"), Quantity: 1, UnitPrice: 0},
			{Section: "RIAS", Subsection: new("MANGGOLO"), Description: new("MANGGOLO 2"), Quantity: 1, UnitPrice: 0},
			{Section: "DEKOR", Subsection: new("GEDUNG HAJI"), Description: new("DEKOR PELAMINAN"), Quantity: 0, UnitPrice: 0},
			{Section: "DEKOR", Subsection: new("GEDUNG HAJI"), Description: new("WELCOME GATE"), Quantity: 0, UnitPrice: 0},
			{Section: "DEKOR", Subsection: new("GEDUNG HAJI"), Description: new("KARPET JALAN + HIAS JALAN"), Quantity: 0, UnitPrice: 0},
			{Section: "DEKOR", Subsection: new("GEDUNG HAJI"), Description: new("AKSESORIS LAMPU GANTUNG"), Quantity: 0, UnitPrice: 0},
			{Section: "DEKOR", Subsection: new("GEDUNG HAJI"), Description: new("DEKOR PHOTOBOTH"), Quantity: 0, UnitPrice: 0},
			{Section: "DEKOR", Subsection: new("GEDUNG HAJI"), Description: new("SEWA BLOWER"), Quantity: 4, UnitPrice: 0},
			{Section: "DEKOR", Subsection: new("GEDUNG HAJI"), Description: new("BACKDROP MUSIC"), Quantity: 1, UnitPrice: 0},
			{Section: "DEKOR", Subsection: new("GEDUNG HAJI"), Description: new("STAND FOTO"), Quantity: 2, UnitPrice: 0},
			{Section: "DEKOR", Subsection: new("GEDUNG HAJI"), Description: new("KOTAK UANG"), Quantity: 2, UnitPrice: 0},
			{Section: "DEKOR", Subsection: new("GEDUNG HAJI"), Description: new("BUKU TAMU"), Quantity: 2, UnitPrice: 0},
			{Section: "DEKOR", Subsection: new("GEDUNG HAJI"), Description: new("MIRROR SELFIE"), Quantity: 1, UnitPrice: 0},
			{Section: "DEKOR", Subsection: new("GEDUNG HAJI"), Description: new("FULL KARPET PELAMINAN"), Quantity: 0, UnitPrice: 0},
			{Section: "DEKOR", Subsection: new("GEDUNG HAJI"), Description: new("FULL KAIN ATAP & PINGGIR"), Quantity: 0, UnitPrice: 0},
			{Section: "RIAS", Subsection: new("PREWEDDING"), Description: new("ADAT JAWA"), Quantity: 1, UnitPrice: 0},
			{Section: "RIAS", Subsection: new("PREWEDDING"), Description: new("MODERN"), Quantity: 1, UnitPrice: 0},
			{Section: "RIAS", Subsection: new("PREWEDDING"), Description: new("LATAR BIRU"), Quantity: 1, UnitPrice: 0},
		}},
		{models.Budget{Name: "Catering Clarissa", Category: models.InvitationCategoryMerdika, Quantity: 0, Unit: "porsi", UnitPrice: 0}, []models.BudgetItem{
			{Section: "MIE PANGSIT BAKSO", Subsection: nil, Description: nil, Quantity: 0, UnitPrice: 0},
			{Section: "ROASTED PECKING DUCK WITH HAINAN RICE", Subsection: nil, Description: nil, Quantity: 0, UnitPrice: 0},
			{Section: "NASI GANDUL KHAS PATI", Subsection: nil, Description: nil, Quantity: 0, UnitPrice: 0},
			{Section: "ZUPPA TOSCANA", Subsection: nil, Description: nil, Quantity: 0, UnitPrice: 0},
			{Section: "DESSERT PACKAGE", Subsection: new("COLD DRINK BAR"), Description: new("GINGER LEMONGRASS"), Quantity: 0, UnitPrice: 0},
			{Section: "DESSERT PACKAGE", Subsection: new("COLD DRINK BAR"), Description: new("BERAS KENCUR"), Quantity: 0, UnitPrice: 0},
			{Section: "DESSERT PACKAGE", Subsection: new("COLD DRINK BAR"), Description: new("FRESH BLENDED JUICE MELON"), Quantity: 0, UnitPrice: 0},
			{Section: "DESSERT PACKAGE", Subsection: new("COLD DRINK BAR"), Description: new("FRESH BLENDED JUICE SIRSAK"), Quantity: 0, UnitPrice: 0},
			{Section: "DESSERT PACKAGE", Subsection: new("COLD DRINK BAR"), Description: new("MOCKTAILS BLUE LANGOON"), Quantity: 0, UnitPrice: 0},
			{Section: "DESSERT PACKAGE", Subsection: new("COLD DRINK BAR"), Description: new("INFUSED WATER BUNGA TELANG"), Quantity: 0, UnitPrice: 0},
			{Section: "DESSERT PACKAGE", Subsection: new("COLD DRINK BAR"), Description: new("AIR MINERAL GELAS"), Quantity: 0, UnitPrice: 0},
			{Section: "DESSERT PACKAGE", Subsection: new("ITALIAN GELATO"), Description: new("COOKIES N CREAM"), Quantity: 0, UnitPrice: 0},
			{Section: "DESSERT PACKAGE", Subsection: new("ITALIAN GELATO"), Description: new("BELGIAN CHOCOLATE"), Quantity: 0, UnitPrice: 0},
			{Section: "DESSERT PACKAGE", Subsection: new("ITALIAN GELATO"), Description: new("STRAWBERRY CHEESECAKE"), Quantity: 0, UnitPrice: 0},
			{Section: "DESSERT PACKAGE", Subsection: new("ITALIAN GELATO"), Description: new("MANGO SORBET"), Quantity: 0, UnitPrice: 0},
			{Section: "SOTO AYAM KEMIRI", Subsection: nil, Description: nil, Quantity: 0, UnitPrice: 0},
			{Section: "PODJOK DJAWI", Subsection: nil, Description: new("ANEKA BUBUR JAWA"), Quantity: 0, UnitPrice: 0},
			{Section: "PODJOK DJAWI", Subsection: nil, Description: new("WEDANG RONDE"), Quantity: 0, UnitPrice: 0},
			{Section: "PODJOK DJAWI", Subsection: nil, Description: new("WEDANG ANGSLE"), Quantity: 0, UnitPrice: 0},
			{Section: "PODJOK DJAWI", Subsection: nil, Description: new("SERABI KUAH"), Quantity: 0, UnitPrice: 0},
			{Section: "PODJOK DJAWI", Subsection: nil, Description: new("KLETHIKAN ANTIK"), Quantity: 0, UnitPrice: 0},
		}},
	}
	for _, entry := range budgets {
		exists, err := model.Query[models.Budget]().WhereEq("name", entry.budget.Name).Exists(ctx)
		if err != nil {
			return err
		}
		if exists {
			continue
		}
		budget := entry.budget
		if err := model.Create(ctx, &budget); err != nil {
			return err
		}
		for i := range entry.items {
			entry.items[i].BudgetID = budget.ID
			entry.items[i].Position = int64(i + 1)
		}
		if err := model.CreateMany(ctx, entry.items); err != nil {
			return err
		}
	}
	return nil
}
