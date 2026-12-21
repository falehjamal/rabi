<script lang="ts">
    import { Link } from '@inertiajs/svelte';
    import CategoryBadge from '../../components/CategoryBadge.svelte';
    import InvitationLayout from '../../layouts/InvitationLayout.svelte';
    import { formatRupiah, type BudgetSummary, type BudgetTotals } from '../../types/budget';
    import { categoryNames, type Category } from '../../types/invitation';

    interface Props {
        budgets: BudgetSummary[];
        category: Category | '';
        totals: BudgetTotals;
    }

    let { budgets, category, totals }: Props = $props();

    const filters = [
        { value: '', label: 'Semua' },
        { value: 'faleh', label: categoryNames.faleh },
        { value: 'merdika', label: categoryNames.merdika },
    ] as const;
    const stats = $derived([
        { label: 'Total RAB', value: totals.all },
        { label: `Total ${categoryNames.faleh}`, value: totals.faleh },
        { label: `Total ${categoryNames.merdika}`, value: totals.merdika },
    ]);
</script>

<InvitationLayout>
    <header class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">RAB</h1>
        <Link href="/rab/create" class="button-primary">Tambah pos</Link>
    </header>
    <section aria-label="Ringkasan anggaran" class="grid gap-3 md:grid-cols-3">
        {#each stats as stat (stat.label)}
            <div class="grid gap-1 rounded-3xl bg-white p-5">
                <p class="text-2xl font-semibold tracking-tight wrap-anywhere">{formatRupiah(stat.value)}</p>
                <p class="text-sm text-gray-600">{stat.label}</p>
            </div>
        {/each}
    </section>
    <nav aria-label="Filter kategori" class="flex flex-wrap gap-1 self-start rounded-3xl bg-white p-1">
        {#each filters as { value, label } (value)}
            <Link
                href="/rab"
                data={value ? { category: value } : {}}
                aria-current={category === value ? 'true' : undefined}
                class="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-gray-600 hover:bg-canvas aria-[current=true]:bg-accent aria-[current=true]:text-white"
            >
                {label}
            </Link>
        {/each}
    </nav>
    <section aria-label="Daftar pos anggaran" class="rounded-3xl bg-white p-3 sm:p-4">
        {#if budgets.length}
            <ul class="grid gap-2">
                {#each budgets as budget (budget.id)}
                    <li>
                        <Link
                            href={`/rab/${budget.id}`}
                            class="flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-canvas px-4 py-3 hover:bg-accent-soft"
                        >
                            <span class="grid min-w-0 gap-0.5">
                                <span class="font-semibold wrap-break-word">{budget.name}</span>
                                <span class="text-xs text-gray-600">{budget.item_count} rincian</span>
                            </span>
                            <span class="grid shrink-0 justify-items-end gap-1">
                                <span class="text-sm font-semibold">{formatRupiah(budget.total)}</span>
                                <CategoryBadge category={budget.category} />
                            </span>
                        </Link>
                    </li>
                {/each}
            </ul>
        {:else}
            <p class="rounded-2xl bg-canvas p-4 text-sm text-gray-600">Belum ada pos anggaran.</p>
        {/if}
    </section>
</InvitationLayout>
