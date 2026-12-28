<script lang="ts">
    import { Link } from '@inertiajs/svelte';
    import CategoryBadge from '../../components/CategoryBadge.svelte';
    import Icon from '../../components/Icon.svelte';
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
    const stats: { label: string; value: number; category?: Category }[] = $derived([
        { label: 'Total RAB', value: totals.all },
        { label: `Total ${categoryNames.faleh}`, value: totals.faleh, category: 'faleh' },
        { label: `Total ${categoryNames.merdika}`, value: totals.merdika, category: 'merdika' },
    ]);
</script>

<InvitationLayout>
    <header class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="page-title">RAB</h1>
        <Link href="/admin/rab/create" class="button-primary"><Icon name="plus" class="size-4" />Tambah pos</Link>
    </header>
    <section aria-label="Ringkasan anggaran" class="grid grid-cols-2 gap-3 md:grid-cols-3">
        {#each stats as stat (stat.label)}
            <div class="card grid gap-1 p-4 first:col-span-2 md:first:col-span-1">
                <div class="flex min-h-6 items-center justify-between gap-2">
                    <p class="text-xs text-gray-600">{stat.label}</p>
                    {#if stat.category}<span class="hidden md:inline-flex"><CategoryBadge category={stat.category} /></span>{/if}
                </div>
                <p class="font-semibold tracking-tight wrap-anywhere {stat.category ? 'text-base' : 'text-xl'} md:text-lg">{formatRupiah(stat.value)}</p>
            </div>
        {/each}
    </section>
    <div class="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Filter kategori" class="filter-group">
            {#each filters as { value, label } (value)}
                <Link
                    href="/admin/rab"
                    data={value ? { category: value } : {}}
                    aria-current={category === value ? 'true' : undefined}
                    class="filter-item"
                >
                    {label}
                </Link>
            {/each}
        </nav>
        <p class="text-xs text-gray-600">{budgets.length} pos anggaran</p>
    </div>
    <section aria-label="Daftar pos anggaran" class="card overflow-hidden">
        {#if budgets.length}
            <ul class="divide-y divide-line">
                {#each budgets as budget (budget.id)}
                    <li>
                        <Link
                            href={`/admin/rab/${budget.id}`}
                            class="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-canvas"
                        >
                            <span class="grid min-w-0 flex-1 gap-0.5">
                                <span class="font-semibold wrap-break-word">{budget.name}</span>
                                <span class="text-xs text-gray-600">{budget.item_count} rincian</span>
                            </span>
                            <span class="grid shrink-0 justify-items-end gap-1">
                                <span class="text-sm font-semibold">{formatRupiah(budget.total)}</span>
                                <CategoryBadge category={budget.category} />
                            </span>
                            <Icon name="next" class="size-4 text-gray-500" />
                        </Link>
                    </li>
                {/each}
            </ul>
        {:else}
            <p class="p-4 text-sm text-gray-600">Belum ada pos anggaran.</p>
        {/if}
    </section>
</InvitationLayout>
