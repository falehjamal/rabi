<script lang="ts">
    import { Form } from '@inertiajs/svelte';
    import InvitationLayout from '../../layouts/InvitationLayout.svelte';
    import type { RundownItem, RundownPage } from '../../types/rundown';

    interface Props {
        page: RundownPage;
        items: RundownItem[];
    }

    let { page, items }: Props = $props();
    let editingId = $state<number | null>(null);
    const last = $derived(items.length - 1);
</script>

<InvitationLayout>
    <header class="flex flex-wrap items-end justify-between gap-3">
        <div class="grid gap-1">
            <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Rundown</h1>
            <p class="text-sm text-gray-600">Susunan acara yang tampil untuk tamu.</p>
        </div>
        <a href="/site/rundown" target="_blank" rel="noreferrer" class="button-secondary">Lihat halaman publik</a>
    </header>

    <Form action="/rundown" method="put" class="grid gap-4 rounded-3xl bg-white p-4 sm:p-6">
        {#snippet children({ errors, processing })}
            <h2 class="text-base font-semibold">Detail acara</h2>
            <label class="grid gap-2 text-sm font-medium">
                Nama pasangan
                <input name="names" value={page.names} required maxlength={120} aria-invalid={Boolean(errors.names)} class="form-input" />
                {#if errors.names}<span class="text-red-700">{errors.names}</span>{/if}
            </label>
            <label class="grid gap-2 text-sm font-medium">
                Tanggal
                <input name="date_label" value={page.date_label} required maxlength={80} aria-invalid={Boolean(errors.date_label)} class="form-input" />
                {#if errors.date_label}<span class="text-red-700">{errors.date_label}</span>{/if}
            </label>
            <label class="grid gap-2 text-sm font-medium">
                Tempat akad
                <input name="akad_place" value={page.akad_place} required maxlength={160} aria-invalid={Boolean(errors.akad_place)} class="form-input" />
                {#if errors.akad_place}<span class="text-red-700">{errors.akad_place}</span>{/if}
            </label>
            <label class="grid gap-2 text-sm font-medium">
                Tempat resepsi
                <input name="resepsi_place" value={page.resepsi_place} required maxlength={160} aria-invalid={Boolean(errors.resepsi_place)} class="form-input" />
                {#if errors.resepsi_place}<span class="text-red-700">{errors.resepsi_place}</span>{/if}
            </label>
            <div class="grid gap-4 sm:grid-cols-2">
                <label class="grid gap-2 text-sm font-medium">
                    <span>Peran penutup <span class="font-normal text-gray-600">(opsional)</span></span>
                    <input name="credit_label" value={page.credit_label} maxlength={40} aria-invalid={Boolean(errors.credit_label)} class="form-input" />
                    {#if errors.credit_label}<span class="text-red-700">{errors.credit_label}</span>{/if}
                </label>
                <label class="grid gap-2 text-sm font-medium">
                    <span>Nama penutup <span class="font-normal text-gray-600">(opsional)</span></span>
                    <input name="credit_name" value={page.credit_name} maxlength={80} aria-invalid={Boolean(errors.credit_name)} class="form-input" />
                    {#if errors.credit_name}<span class="text-red-700">{errors.credit_name}</span>{/if}
                </label>
            </div>
            <button type="submit" disabled={processing} class="button-primary w-fit">Simpan detail</button>
        {/snippet}
    </Form>

    <section class="grid gap-3" aria-label="Daftar acara">
        <h2 class="text-base font-semibold">Susunan acara</h2>
        {#if items.length === 0}
            <p class="rounded-2xl bg-white p-4 text-sm text-gray-600">Belum ada acara.</p>
        {/if}
        <ol class="grid gap-3">
            {#each items as item, index (item.id)}
                <li class="rounded-3xl bg-white p-4">
                    {#if editingId === item.id}
                        <Form action={`/rundown-items/${item.id}`} method="put" class="grid gap-3">
                            {#snippet children({ errors, processing })}
                                <label class="grid gap-2 text-sm font-medium">
                                    Waktu
                                    <input name="time_label" value={item.time_label} required maxlength={40} aria-invalid={Boolean(errors.time_label)} class="form-input" />
                                    {#if errors.time_label}<span class="text-red-700">{errors.time_label}</span>{/if}
                                </label>
                                <label class="grid gap-2 text-sm font-medium">
                                    Acara
                                    <input name="title" value={item.title} required maxlength={160} aria-invalid={Boolean(errors.title)} class="form-input" />
                                    {#if errors.title}<span class="text-red-700">{errors.title}</span>{/if}
                                </label>
                                <div class="flex flex-wrap gap-2">
                                    <button type="submit" disabled={processing} class="button-primary">Simpan</button>
                                    <button type="button" class="button-secondary" onclick={() => (editingId = null)}>Batal</button>
                                </div>
                            {/snippet}
                        </Form>
                    {:else}
                        <div class="flex flex-wrap items-start justify-between gap-3">
                            <div class="grid gap-1">
                                <p class="text-sm font-semibold text-accent">{item.time_label}</p>
                                <p class="text-base">{item.title}</p>
                            </div>
                            <div class="flex flex-wrap gap-2">
                                <Form action={`/rundown-items/${item.id}/moves`} method="post">
                                    {#snippet children({ processing })}
                                        <input type="hidden" name="direction" value="up" />
                                        <button type="submit" disabled={processing || index === 0} class="button-secondary">Naik</button>
                                    {/snippet}
                                </Form>
                                <Form action={`/rundown-items/${item.id}/moves`} method="post">
                                    {#snippet children({ processing })}
                                        <input type="hidden" name="direction" value="down" />
                                        <button type="submit" disabled={processing || index === last} class="button-secondary">Turun</button>
                                    {/snippet}
                                </Form>
                                <button type="button" class="button-secondary" onclick={() => (editingId = item.id)}>Ubah</button>
                                <Form action={`/rundown-items/${item.id}`} method="delete" onBefore={() => window.confirm(`Hapus acara ${item.title}?`)}>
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
        </ol>
    </section>

    {#key items.length}
        <Form id="tambah" action="/rundown-items" method="post" class="grid gap-4 rounded-3xl bg-white p-4 sm:p-6">
            {#snippet children({ errors, processing })}
                <h2 class="text-base font-semibold">Tambah acara</h2>
                <label class="grid gap-2 text-sm font-medium">
                    Waktu
                    <input name="time_label" value="" required maxlength={40} placeholder="08.00 WIB" aria-invalid={Boolean(errors.time_label)} class="form-input" />
                    {#if errors.time_label}<span class="text-red-700">{errors.time_label}</span>{/if}
                </label>
                <label class="grid gap-2 text-sm font-medium">
                    Acara
                    <input name="title" value="" required maxlength={160} aria-invalid={Boolean(errors.title)} class="form-input" />
                    {#if errors.title}<span class="text-red-700">{errors.title}</span>{/if}
                </label>
                <button type="submit" disabled={processing} class="button-primary w-fit">Tambah acara</button>
            {/snippet}
        </Form>
    {/key}
</InvitationLayout>
