<script lang="ts">
    import { Link } from '@inertiajs/svelte';
    import SiteLayout from '../../layouts/SiteLayout.svelte';
    import type { RundownPage } from '../../types/rundown';

    let { page }: { page: RundownPage } = $props();
</script>

<SiteLayout center>
    <header class="flex flex-col items-center gap-3 text-center">
        <p class="text-sm text-wedding-olive-deep">Pernikahan</p>
        <svg class="h-6 w-12 text-wedding-olive" viewBox="0 0 48 24" aria-hidden="true">
            <circle cx="16" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.2" />
            <circle cx="32" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.2" />
        </svg>
        <h1 class="font-serif text-4xl leading-tight sm:text-5xl">{page.names}</h1>
        {#if page.date_label}
            <p class="text-lg">{page.date_label}</p>
        {/if}
        <p class="max-w-xs text-sm leading-relaxed text-wedding-olive-deep">Undangan lengkap sedang disiapkan. Susunan acara sudah bisa dilihat.</p>
    </header>
    <div class="mt-8 flex flex-wrap justify-center gap-2">
        <Link
            href="/site/rundown"
            class="inline-flex min-h-11 items-center justify-center rounded-full bg-wedding-olive px-5 text-sm font-semibold text-white hover:bg-wedding-olive-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wedding-olive"
        >
            Lihat susunan acara
        </Link>
        <Link
            href="/site/maps"
            class="inline-flex min-h-11 items-center justify-center rounded-full border border-wedding-olive bg-white px-5 text-sm font-semibold text-wedding-olive-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wedding-olive"
        >
            Langsung ke Lokasi
        </Link>
    </div>
</SiteLayout>
