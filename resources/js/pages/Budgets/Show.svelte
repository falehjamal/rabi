<script lang="ts">
    import { Form, Link } from '@inertiajs/svelte';
    import CategoryBadge from '../../components/CategoryBadge.svelte';
    import InvitationLayout from '../../layouts/InvitationLayout.svelte';
    import { formatRupiah, type Budget, type BudgetItem } from '../../types/budget';

    interface Props {
        budget: Budget;
        items: BudgetItem[];
    }

    let { budget, items }: Props = $props();
    let editingId = $state<number | null>(null);

    const path = $derived(`/rab/${budget.id}`);
    const baseTotal = $derived(budget.quantity * budget.unit_price);
    const itemsTotal = $derived(items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0));
    const sections = $derived([...new Set(items.map((item) => item.section))]);
    const groups = $derived.by(() => {
        const result: { key: number; section: string; subsection: string | null; items: BudgetItem[] }[] = [];
        for (const item of items) {
            const last = result.at(-1);
            if (last && last.section === item.section && last.subsection === item.subsection) {
                last.items.push(item);
            } else {
                result.push({ key: item.id, section: item.section, subsection: item.subsection, items: [item] });
            }
        }
        return result;
    });
</script>

{#snippet itemFields(item: BudgetItem | null, errors: Record<string, string>)}
    <label class="grid gap-2 text-sm font-medium">
        Kelompok
        <input name="section" value={item?.section ?? ''} required maxlength={120} list="budget-sections" placeholder="RIAS / NAMA MENU" aria-invalid={Boolean(errors.section)} class="form-input" />
        {#if errors.section}<span class="text-red-700">{errors.section}</span>{/if}
    </label>
    <label class="grid gap-2 text-sm font-medium">
        <span>Sub kelompok <span class="font-normal text-gray-600">(opsional)</span></span>
        <input name="subsection" value={item?.subsection ?? ''} maxlength={120} aria-invalid={Boolean(errors.subsection)} class="form-input" />
        {#if errors.subsection}<span class="text-red-700">{errors.subsection}</span>{/if}
    </label>
    <label class="grid gap-2 text-sm font-medium">
        <span>Keterangan <span class="font-normal text-gray-600">(opsional)</span></span>
        <input name="description" value={item?.description ?? ''} maxlength={160} aria-invalid={Boolean(errors.description)} class="form-input" />
        {#if errors.description}<span class="text-red-700">{errors.description}</span>{/if}
    </label>
    <div class="grid gap-4 sm:grid-cols-2">
        <label class="grid gap-2 text-sm font-medium">
            Jumlah
            <input type="number" inputmode="numeric" name="quantity" value={item?.quantity ?? 1} required min={0} step={1} aria-invalid={Boolean(errors.quantity)} class="form-input" />
            {#if errors.quantity}<span class="text-red-700">{errors.quantity}</span>{/if}
        </label>
        <label class="grid gap-2 text-sm font-medium">
            Harga satuan
            <input type="number" inputmode="numeric" name="unit_price" value={item?.unit_price ?? 0} required min={0} step={1} aria-invalid={Boolean(errors.unit_price)} class="form-input" />
            {#if errors.unit_price}<span class="text-red-700">{errors.unit_price}</span>{/if}
        </label>
    </div>
{/snippet}

<InvitationLayout>
    <Link href="/rab" class="inline-flex min-h-11 items-center self-start text-sm font-semibold text-accent hover:underline">
        Kembali ke RAB
    </Link>
    <article class="grid gap-5 rounded-3xl bg-white p-5 sm:p-7">
        <header class="flex flex-wrap items-center justify-between gap-3">
            <h1 class="min-w-0 text-2xl font-semibold tracking-tight wrap-break-word sm:text-3xl">{budget.name}</h1>
            <CategoryBadge category={budget.category} />
        </header>
        <div class="grid gap-3 md:grid-cols-3">
            <div class="grid gap-1 rounded-2xl bg-canvas p-4">
                <p class="text-xl font-semibold wrap-anywhere">{formatRupiah(baseTotal)}</p>
                <p class="text-sm text-gray-600">{budget.quantity} {budget.unit} × {formatRupiah(budget.unit_price)}</p>
            </div>
            <div class="grid gap-1 rounded-2xl bg-canvas p-4">
                <p class="text-xl font-semibold wrap-anywhere">{formatRupiah(itemsTotal)}</p>
                <p class="text-sm text-gray-600">Rincian tambahan</p>
            </div>
            <div class="grid gap-1 rounded-2xl bg-accent-soft p-4">
                <p class="text-xl font-semibold text-accent wrap-anywhere">{formatRupiah(baseTotal + itemsTotal)}</p>
                <p class="text-sm text-gray-600">Total</p>
            </div>
        </div>
        <div class="flex flex-wrap gap-2">
            <Link href={path + '/edit'} class="button-primary">Ubah</Link>
            <Form action={path} method="delete" onBefore={() => window.confirm(`Hapus ${budget.name} beserta semua rinciannya?`)}>
                {#snippet children({ processing })}
                    <button
                        type="submit"
                        disabled={processing}
                        class="inline-flex min-h-11 items-center rounded-full bg-red-50 px-5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                    >
                        Hapus
                    </button>
                {/snippet}
            </Form>
        </div>
    </article>

    <datalist id="budget-sections">
        {#each sections as section (section)}<option value={section}></option>{/each}
    </datalist>

    <section class="grid gap-3" aria-label="Rincian anggaran">
        <h2 class="text-base font-semibold">Rincian</h2>
        {#if items.length === 0}
            <p class="rounded-2xl bg-white p-4 text-sm text-gray-600">Belum ada rincian.</p>
        {/if}
        {#each groups as group (group.key)}
            <div class="grid gap-2 rounded-3xl bg-white p-4">
                <p class="text-sm font-semibold text-accent wrap-break-word">
                    {group.section}{#if group.subsection}<span class="text-gray-600"> · {group.subsection}</span>{/if}
                </p>
                <ul class="grid gap-2">
                    {#each group.items as item (item.id)}
                        <li class="rounded-2xl bg-canvas p-3">
                            {#if editingId === item.id}
                                <Form action={`/rab-items/${item.id}`} method="put" class="grid gap-3">
                                    {#snippet children({ errors, processing })}
                                        {@render itemFields(item, errors)}
                                        <div class="flex flex-wrap gap-2">
                                            <button type="submit" disabled={processing} class="button-primary">Simpan</button>
                                            <button type="button" class="button-secondary bg-white" onclick={() => (editingId = null)}>Batal</button>
                                        </div>
                                    {/snippet}
                                </Form>
                            {:else}
                                <div class="flex flex-wrap items-center justify-between gap-3">
                                    <div class="grid min-w-0 gap-0.5">
                                        <p class="wrap-break-word">{item.description || item.section}</p>
                                        {#if item.quantity || item.unit_price}
                                            <p class="text-xs text-gray-600">
                                                {item.quantity} × {formatRupiah(item.unit_price)} =
                                                <span class="font-semibold text-ink">{formatRupiah(item.quantity * item.unit_price)}</span>
                                            </p>
                                        {/if}
                                    </div>
                                    <div class="flex flex-wrap gap-2">
                                        <button type="button" class="button-secondary bg-white" onclick={() => (editingId = item.id)}>Ubah</button>
                                        <Form
                                            action={`/rab-items/${item.id}`}
                                            method="delete"
                                            onBefore={() => window.confirm(`Hapus rincian ${item.description || item.section}?`)}
                                        >
                                            {#snippet children({ processing })}
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    class="inline-flex min-h-11 items-center rounded-full bg-red-50 px-5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                                                >
                                                    Hapus
                                                </button>
                                            {/snippet}
                                        </Form>
                                    </div>
                                </div>
                            {/if}
                        </li>
                    {/each}
                </ul>
            </div>
        {/each}
    </section>

    {#key items.length}
        <Form action={`${path}/items`} method="post" class="grid gap-4 rounded-3xl bg-white p-4 sm:p-6">
            {#snippet children({ errors, processing })}
                <h2 class="text-base font-semibold">Tambah rincian</h2>
                {@render itemFields(null, errors)}
                <button type="submit" disabled={processing} class="button-primary w-fit">Tambah rincian</button>
            {/snippet}
        </Form>
    {/key}
</InvitationLayout>
