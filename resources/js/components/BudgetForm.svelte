<script lang="ts">
    import { Form, Link } from '@inertiajs/svelte';
    import type { Budget } from '../types/budget';
    import { categoryNames } from '../types/invitation';

    let { budget }: { budget?: Budget } = $props();
    const action = $derived(budget ? `/admin/rab/${budget.id}` : '/admin/rab');
</script>

<Form {action} method={budget ? 'put' : 'post'} class="grid max-w-xl gap-5 card p-5 sm:p-7">
    {#snippet children({ errors, processing })}
        <label class="grid gap-2 text-sm font-medium">
            Nama vendor atau pos
            <input name="name" value={budget?.name ?? ''} required maxlength={160} aria-invalid={Boolean(errors.name)} class="form-input" />
            {#if errors.name}<span class="text-red-700">{errors.name}</span>{/if}
        </label>
        <label class="grid gap-2 text-sm font-medium">
            Kategori
            <select name="category" required aria-invalid={Boolean(errors.category)} class="form-input">
                <option value="" disabled selected={!budget}>Pilih kategori</option>
                {#each Object.entries(categoryNames) as [value, name] (value)}
                    <option {value} selected={budget?.category === value}>{name}</option>
                {/each}
            </select>
            {#if errors.category}<span class="text-red-700">{errors.category}</span>{/if}
        </label>
        <div class="grid gap-4 sm:grid-cols-3">
            <label class="grid gap-2 text-sm font-medium">
                Jumlah
                <input type="number" inputmode="numeric" name="quantity" value={budget?.quantity ?? 1} required min={0} step={1} aria-invalid={Boolean(errors.quantity)} class="form-input" />
                {#if errors.quantity}<span class="text-red-700">{errors.quantity}</span>{/if}
            </label>
            <label class="grid gap-2 text-sm font-medium">
                Satuan
                <input name="unit" value={budget?.unit ?? 'paket'} required maxlength={20} placeholder="paket / porsi" aria-invalid={Boolean(errors.unit)} class="form-input" />
                {#if errors.unit}<span class="text-red-700">{errors.unit}</span>{/if}
            </label>
            <label class="grid gap-2 text-sm font-medium">
                Harga per satuan
                <input type="number" inputmode="numeric" name="unit_price" value={budget?.unit_price ?? 0} required min={0} step={1} aria-invalid={Boolean(errors.unit_price)} class="form-input" />
                {#if errors.unit_price}<span class="text-red-700">{errors.unit_price}</span>{/if}
            </label>
        </div>
        <div class="flex flex-wrap gap-2">
            <button type="submit" disabled={processing} class="button-primary">Simpan</button>
            <Link href={budget ? action : '/admin/rab'} class="button-secondary">Batal</Link>
        </div>
    {/snippet}
</Form>
