<script lang="ts">
    import { Form, Link } from '@inertiajs/svelte';
    import CategoryBadge from '../../components/CategoryBadge.svelte';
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
        <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Daftar undangan</h1>
        <Link href="/invitations/create" class="button-primary">Tambah undangan</Link>
    </header>
    {#key filterKey}
        <Form action="/invitations" method="get" role="search" class="flex items-center gap-2">
            {#snippet children({ processing })}
                {#if category}<input type="hidden" name="category" value={category} />{/if}
                {#if sub_category}<input type="hidden" name="sub_category" value={sub_category} />{/if}
                <input
                    type="search"
                    name="q"
                    value={search}
                    placeholder="Cari nama, nomor HP, alamat, atau sub kategori"
                    aria-label="Cari nama, nomor HP, alamat, atau sub kategori"
                    class="form-input min-w-0 grow bg-white"
                />
                <button type="submit" disabled={processing} class="button-primary shrink-0">Cari</button>
            {/snippet}
        </Form>
    {/key}
    <nav aria-label="Filter kategori" class="flex flex-wrap gap-1 self-start rounded-3xl bg-white p-1">
        {#each filters as { value, label } (value)}
            <Link
                href="/invitations"
                data={{
                    ...(value ? { category: value } : {}),
                    ...(search ? { q: search } : {}),
                }}
                aria-current={category === value ? 'true' : undefined}
                class="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-gray-600 hover:bg-canvas aria-[current=true]:bg-accent aria-[current=true]:text-white"
            >
                {label}
            </Link>
        {/each}
    </nav>
    <nav aria-label="Filter sub kategori" class="flex flex-wrap gap-1 self-start rounded-3xl bg-white p-1">
        <Link
            href="/invitations"
            data={{
                ...(category ? { category } : {}),
                ...(search ? { q: search } : {}),
            }}
            aria-current={!sub_category ? 'true' : undefined}
            class="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-gray-600 hover:bg-canvas aria-[current=true]:bg-accent aria-[current=true]:text-white"
        >
            Semua sub
        </Link>
        {#each sub_categories as value (value)}
            <Link
                href="/invitations"
                data={{
                    ...(category ? { category } : {}),
                    sub_category: value,
                    ...(search ? { q: search } : {}),
                }}
                aria-current={sub_category === value ? 'true' : undefined}
                class="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-gray-600 hover:bg-canvas aria-[current=true]:bg-accent aria-[current=true]:text-white"
            >
                {value}
            </Link>
        {/each}
    </nav>
    <section class="rounded-3xl bg-white p-3 sm:p-4">
        <p aria-live="polite" class="px-2 pb-3 text-sm font-semibold text-gray-700">
            {filtersActive ? `${formatCount.format(matched)} dari ${totalCount} undangan` : `Total ${totalCount} undangan`}
        </p>
        {#if invitations.length}
            {#key filterKey}
                <!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users can focus and scroll the results.) -->
                <section
                    aria-label="Hasil undangan"
                    tabindex="0"
                    class="max-h-[min(60dvh,40rem)] overflow-y-auto overscroll-contain rounded-2xl"
                >
                    <ul class="grid gap-2">
                        {#each invitations as invitation (invitation.id)}
                            <li>
                                <Link
                                    href={`/invitations/${invitation.id}`}
                                    class="flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-canvas px-4 py-3 hover:bg-accent-soft"
                                >
                                    <span class="grid min-w-0 gap-0.5">
                                        <span class="font-semibold wrap-break-word">{invitation.name}</span>
                                        <span class="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                                            {#if invitation.sub_category}
                                                <span class="rounded-full bg-white px-2.5 py-0.5 font-semibold text-gray-700"
                                                    >{invitation.sub_category}</span
                                                >
                                            {/if}
                                            {#if invitation.phone}
                                                <span class="wrap-anywhere">{invitation.phone}</span>
                                            {/if}
                                        </span>
                                    </span>
                                    <CategoryBadge category={invitation.category} />
                                </Link>
                            </li>
                        {/each}
                    </ul>
                </section>
            {/key}
        {:else}
            <p class="rounded-2xl bg-canvas p-4 text-sm text-gray-600">
                {filtersActive ? 'Tidak ada undangan yang cocok.' : 'Belum ada undangan.'}
            </p>
        {/if}
    </section>
</InvitationLayout>
