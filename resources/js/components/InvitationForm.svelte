<script lang="ts">
    import { Form, Link } from '@inertiajs/svelte';
    import { categoryNames, type Invitation } from '../types/invitation';

    let {
        invitation,
        sub_categories = [],
    }: {
        invitation?: Invitation;
        sub_categories?: string[];
    } = $props();
    const action = $derived(invitation ? `/invitations/${invitation.id}` : '/invitations');
</script>

<Form {action} method={invitation ? 'put' : 'post'} class="grid max-w-xl gap-5 rounded-3xl bg-white p-5 sm:p-7">
    {#snippet children({ errors, processing })}
        <label class="grid gap-2 text-sm font-medium">
            Nama
            <input name="name" value={invitation?.name ?? ''} required maxlength={150} aria-invalid={Boolean(errors.name)} class="form-input" />
            {#if errors.name}<span class="text-red-700">{errors.name}</span>{/if}
        </label>
        <label class="grid gap-2 text-sm font-medium">
            Kategori
            <select name="category" required aria-invalid={Boolean(errors.category)} class="form-input">
                <option value="" disabled selected={!invitation}>Pilih kategori</option>
                {#each Object.entries(categoryNames) as [value, name] (value)}
                    <option {value} selected={invitation?.category === value}>{name}</option>
                {/each}
            </select>
            {#if errors.category}<span class="text-red-700">{errors.category}</span>{/if}
        </label>
        <label class="grid gap-2 text-sm font-medium">
            <span>Sub kategori <span class="font-normal text-gray-600">(opsional)</span></span>
            <input
                name="sub_category"
                value={invitation?.sub_category ?? ''}
                maxlength={40}
                list="invitation-sub-categories"
                placeholder="Pilih atau ketik baru"
                autocomplete="off"
                aria-invalid={Boolean(errors.sub_category)}
                class="form-input"
            />
            <datalist id="invitation-sub-categories">
                {#each sub_categories as value (value)}<option {value}></option>{/each}
            </datalist>
            {#if errors.sub_category}<span class="text-red-700">{errors.sub_category}</span>{/if}
        </label>
        <label class="grid gap-2 text-sm font-medium">
            <span>Nomor HP <span class="font-normal text-gray-600">(opsional)</span></span>
            <input type="tel" name="phone" value={invitation?.phone ?? ''} maxlength={40} aria-invalid={Boolean(errors.phone)} class="form-input" />
            {#if errors.phone}<span class="text-red-700">{errors.phone}</span>{/if}
        </label>
        <label class="grid gap-2 text-sm font-medium">
            <span>Alamat <span class="font-normal text-gray-600">(opsional)</span></span>
            <textarea name="address" value={invitation?.address ?? ''} rows={3} maxlength={2000} aria-invalid={Boolean(errors.address)} class="form-input"></textarea>
            {#if errors.address}<span class="text-red-700">{errors.address}</span>{/if}
        </label>
        <div class="flex flex-wrap gap-2">
            <button type="submit" disabled={processing} class="button-primary">Simpan</button>
            <Link href={action} class="button-secondary">Batal</Link>
        </div>
    {/snippet}
</Form>
