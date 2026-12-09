<script lang="ts">
    import CategoryBadge from '../../components/CategoryBadge.svelte';
    import PageNavigation from '../../components/PageNavigation.svelte';
    import InvitationLayout from '../../layouts/InvitationLayout.svelte';
    import type { Category } from '../../types/invitation';

    interface Deletion {
        id: number;
        name: string;
        category: Category;
        deleted_by: string;
        deleted_at: string;
    }

    interface Props {
        deletions: Deletion[];
        previous: string;
        next: string;
    }

    let { deletions, previous, next }: Props = $props();
    const formatTime = new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Jakarta',
    });
</script>

<InvitationLayout>
    <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Riwayat hapus</h1>
    {#if deletions.length}
        <ul class="grid gap-2">
            {#each deletions as entry (entry.id)}
                <li class="grid gap-2 rounded-2xl bg-white p-4">
                    <div class="flex items-center justify-between gap-3">
                        <p class="min-w-0 font-semibold wrap-break-word">{entry.name}</p>
                        <CategoryBadge category={entry.category} />
                    </div>
                    <p class="flex flex-wrap gap-x-2 gap-y-1 text-xs text-gray-600">
                        <span>Dihapus oleh {entry.deleted_by}</span>
                        <time datetime={entry.deleted_at}>{formatTime.format(new Date(entry.deleted_at))} WIB</time>
                    </p>
                </li>
            {/each}
        </ul>
    {:else}
        <p class="rounded-2xl bg-white p-4 text-sm text-gray-600">Belum ada undangan yang dihapus.</p>
    {/if}
    <PageNavigation {previous} {next} />
</InvitationLayout>
