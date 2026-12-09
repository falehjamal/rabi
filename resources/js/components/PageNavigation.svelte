<script lang="ts">
    import { Link } from '@inertiajs/svelte';

    let { previous, next }: { previous: string; next: string } = $props();
</script>

{#if previous || next}
    <nav aria-label="Halaman hasil" class="flex gap-2">
        {#if previous}<Link href={previous} class="button-secondary">Sebelumnya</Link>{/if}
        {#if next}<Link href={next} class="button-secondary ml-auto">Berikutnya</Link>{/if}
    </nav>
{/if}
