<script lang="ts">
    import { Form, Link } from '@inertiajs/svelte';
    import CategoryBadge from '../../components/CategoryBadge.svelte';
    import Icon from '../../components/Icon.svelte';
    import InvitationLayout from '../../layouts/InvitationLayout.svelte';
    import { categoryNames, type Category, type InvitationSummary } from '../../types/invitation';

    interface Props {
        invitations: InvitationSummary[];
        category: Category | '';
        sub_category: string;
        search: string;
        total: number;
        matched: number;
        sub_categories: string[];
    }

    let { invitations, category, sub_category, search, total, matched, sub_categories }: Props = $props();

    const filters = [
        { value: '', label: 'Semua' },
        { value: 'faleh', label: categoryNames.faleh },
        { value: 'merdika', label: categoryNames.merdika },
    ] as const;

    const formatCount = new Intl.NumberFormat('id-ID');
    const filtersActive = $derived(Boolean(category || sub_category || search));
    const filterKey = $derived(`${category}:${sub_category}:${search}`);
    const totalCount = $derived(formatCount.format(total));
</script>

<InvitationLayout>
    <header class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="page-title">Daftar undangan</h1>
        <Link href="/admin/invitations/create" class="button-primary"><Icon name="plus" class="size-4" />Tambah undangan</Link>
    </header>
    {#key filterKey}
        <Form action="/admin/invitations" method="get" role="search" class="flex items-center gap-2">
            {#snippet children({ processing })}
                {#if category}<input type="hidden" name="category" value={category} />{/if}
                {#if sub_category}<input type="hidden" name="sub_category" value={sub_category} />{/if}
                <input
                    type="search"
                    name="q"
                    value={search}
                    placeholder="Cari nama, nomor HP, alamat, atau sub kategori"
                    aria-label="Cari nama, nomor HP, alamat, atau sub kategori"
                    class="form-input min-w-0 grow"
                />
                <button type="submit" disabled={processing} class="button-primary shrink-0">Cari</button>
            {/snippet}
        </Form>
    {/key}
    <nav aria-label="Filter kategori" class="filter-group">
        {#each filters as { value, label } (value)}
            <Link
                href="/admin/invitations"
                data={{
                    ...(value ? { category: value } : {}),
                    ...(search ? { q: search } : {}),
                }}
                aria-current={category === value ? 'true' : undefined}
                class="filter-item"
            >
                {label}
            </Link>
        {/each}
    </nav>
    <nav aria-label="Filter sub kategori" class="filter-group">
        <Link
            href="/admin/invitations"
            data={{
                ...(category ? { category } : {}),
                ...(search ? { q: search } : {}),
            }}
            aria-current={!sub_category ? 'true' : undefined}
            class="filter-item"
        >
            Semua sub
        </Link>
        {#each sub_categories as value (value)}
            <Link
                href="/admin/invitations"
                data={{
                    ...(category ? { category } : {}),
                    sub_category: value,
                    ...(search ? { q: search } : {}),
                }}
                aria-current={sub_category === value ? 'true' : undefined}
                class="filter-item"
            >
                {value}
            </Link>
        {/each}
    </nav>
    <section class="card overflow-hidden">
        <p aria-live="polite" class="border-b border-line px-4 py-3 text-xs text-gray-600">
            {filtersActive ? `${formatCount.format(matched)} dari ${totalCount} undangan` : `Total ${totalCount} undangan`}
        </p>
        {#if invitations.length}
            {#key filterKey}
                <!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users can focus and scroll the results.) -->
                <section
                    aria-label="Hasil undangan"
                    tabindex="0"
                    class="max-h-[min(60dvh,40rem)] overflow-y-auto overscroll-contain"
                >
                    <ul class="divide-y divide-line">
                        {#each invitations as invitation (invitation.id)}
                            <li>
                                <Link
                                    href={`/admin/invitations/${invitation.id}`}
                                    class="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-canvas"
                                >
                                    <span class="grid min-w-0 flex-1 gap-1">
                                        <span class="font-semibold wrap-break-word">{invitation.name}</span>
                                        <span class="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                                            {#if invitation.sub_category}
                                                <span class="rounded-md bg-muted px-2 py-0.5 font-medium text-gray-700"
                                                    >{invitation.sub_category}</span
                                                >
                                            {/if}
                                            {#if invitation.phone}
                                                <span class="wrap-anywhere">{invitation.phone}</span>
                                            {/if}
                                        </span>
                                    </span>
                                    <CategoryBadge category={invitation.category} />
                                    <Icon name="next" class="size-4 text-gray-500" />
                                </Link>
                            </li>
                        {/each}
                    </ul>
                </section>
            {/key}
        {:else}
            <p class="p-4 text-sm text-gray-600">
                {filtersActive ? 'Tidak ada undangan yang cocok.' : 'Belum ada undangan.'}
            </p>
        {/if}
    </section>
</InvitationLayout>
