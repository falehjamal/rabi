<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        children: Snippet;
        center?: boolean;
        fill?: boolean;
    }

    let { children, center = false, fill = false }: Props = $props();
    const page = $derived(
        fill
            ? 'h-dvh overflow-hidden bg-wedding-ground px-3 py-3 text-wedding-ink sm:px-6 sm:py-6'
            : 'min-h-dvh bg-wedding-ground px-3 py-4 text-wedding-ink sm:px-6 sm:py-10',
    );
    const frame = $derived(
        fill
            ? 'relative mx-auto flex h-full min-h-0 w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-wedding-line bg-wedding-canvas px-4 py-5 sm:px-6'
            : center
              ? 'relative mx-auto flex min-h-[calc(100dvh-2rem)] w-full max-w-md flex-col justify-center overflow-hidden rounded-3xl border border-wedding-line bg-wedding-canvas px-5 py-8 sm:min-h-0 sm:px-7'
              : 'relative mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-wedding-line bg-wedding-canvas px-5 py-8 sm:px-7',
    );
    const body = $derived(fill ? 'relative flex min-h-0 flex-1 flex-col' : 'relative');
</script>

<div class={page}>
    <article class={frame}>
        <svg class="pointer-events-none absolute -top-2 -left-2 h-24 w-24 text-wedding-olive/35" viewBox="0 0 96 96" aria-hidden="true">
            <path
                d="M18 62c12-2 18-14 18-26 8 10 14 14 26 16-14 2-20 14-22 28-2-12-10-18-22-18z"
                fill="currentColor"
            />
            <circle cx="28" cy="28" r="8" fill="none" stroke="currentColor" stroke-width="1.4" />
        </svg>
        <svg class="pointer-events-none absolute -right-3 -bottom-3 h-28 w-28 text-wedding-olive/30" viewBox="0 0 112 112" aria-hidden="true">
            <path d="M70 24c2 16-6 28-20 36 16 4 28 16 32 32 6-16 18-24 34-26-16-4-26-16-28-32-4 14-12 20-18-10z" fill="currentColor" />
            <circle cx="78" cy="78" r="10" fill="none" stroke="currentColor" stroke-width="1.4" />
        </svg>
        <div class={body}>
            {@render children()}
        </div>
    </article>
</div>
