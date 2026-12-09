<script lang="ts">
    import { categoryNames, type Category } from '../types/invitation';

    let { category }: { category: Category } = $props();
    const color = $derived(category === 'faleh' ? 'bg-accent-soft text-accent' : 'bg-orange-soft text-orange-ink');
</script>

<span class="inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold {color}">
    {categoryNames[category]}
</span>
