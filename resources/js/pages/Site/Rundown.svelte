<script lang="ts">
    import { Link } from '@inertiajs/svelte';
    import SiteLayout from '../../layouts/SiteLayout.svelte';
    import type { RundownItem, RundownPage } from '../../types/rundown';

    interface Props {
        page: RundownPage;
        items: RundownItem[];
    }

    let { page, items }: Props = $props();
    const credit = $derived([page.credit_label, page.credit_name].filter(Boolean).join(': '));
    const last = $derived(items.length - 1);
</script>

<SiteLayout fill>
    <header class="flex shrink-0 flex-col items-center gap-1.5 text-center">
        <p class="text-sm text-wedding-olive-deep">Rundown acara</p>
        <svg class="h-5 w-10 text-wedding-olive" viewBox="0 0 48 24" aria-hidden="true">
            <circle cx="16" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.2" />
            <circle cx="32" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.2" />
        </svg>
        <h1 class="font-serif text-4xl leading-tight">{page.names}</h1>
        {#if page.date_label}
            <p class="text-sm font-semibold">{page.date_label}</p>
        {/if}
        <div class="grid gap-0.5 text-sm leading-snug text-wedding-olive-deep">
            {#if page.akad_place}<p>Akad: {page.akad_place}</p>{/if}
            {#if page.resepsi_place}<p>Resepsi: {page.resepsi_place}</p>{/if}
        </div>
    </header>

    {#if items.length}
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <div
            tabindex="0"
            aria-label="Susunan acara"
            class="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wedding-olive"
        >
            <ol>
                {#each items as item, index (item.id)}
                    {@const onLeft = index % 2 === 0}
                    <li class="grid grid-cols-[minmax(0,1fr)_1.25rem_minmax(0,1fr)] items-center">
                        <div class={onLeft ? 'flex justify-end py-2 pr-2' : 'py-2 pr-2 text-right'}>
                            {#if onLeft}
                                <p class="max-w-full rounded-full bg-wedding-olive px-3 py-2 text-center text-xs leading-tight font-semibold text-white shadow-sm ring-4 ring-wedding-olive/15">
                                    {item.time_label}
                                </p>
                            {:else}
                                <p class="rounded-2xl bg-wedding-card px-3 py-2.5 text-sm leading-snug">{item.title}</p>
                            {/if}
                        </div>
                        <div class="relative self-stretch">
                            {#if index > 0}
                                <span class="absolute top-0 bottom-1/2 left-1/2 w-px -translate-x-1/2 bg-wedding-line"></span>
                            {/if}
                            {#if index < last}
                                <span class="absolute top-1/2 bottom-0 left-1/2 w-px -translate-x-1/2 bg-wedding-line"></span>
                            {/if}
                            <span class="absolute top-1/2 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-wedding-olive ring-4 ring-wedding-canvas"></span>
                        </div>
                        <div class={onLeft ? 'py-2 pl-2' : 'flex justify-start py-2 pl-2'}>
                            {#if onLeft}
                                <p class="rounded-2xl bg-wedding-card px-3 py-2.5 text-sm leading-snug">{item.title}</p>
                            {:else}
                                <p class="max-w-full rounded-full border border-wedding-olive bg-white px-3 py-2 text-center text-xs leading-tight font-semibold text-wedding-olive-deep shadow-sm">
                                    {item.time_label}
                                </p>
                            {/if}
                        </div>
                    </li>
                {/each}
            </ol>
        </div>
    {:else}
        <p class="mt-8 text-center text-sm text-wedding-olive-deep">Susunan acara belum diisi.</p>
    {/if}

    <footer class="flex shrink-0 flex-col items-center gap-2 pt-4 text-center">
        {#if credit}
            <p class="text-sm">{credit}</p>
        {/if}
        <Link
            href="/site"
            class="inline-flex min-h-11 items-center text-sm text-wedding-olive-deep underline decoration-wedding-line underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wedding-olive"
        >
            Kembali ke undangan
        </Link>
    </footer>
</SiteLayout>
