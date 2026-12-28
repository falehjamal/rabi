<script lang="ts">
    import { Form, Link } from '@inertiajs/svelte';
    import CategoryBadge from '../../components/CategoryBadge.svelte';
    import InvitationLayout from '../../layouts/InvitationLayout.svelte';
    import type { Invitation } from '../../types/invitation';

    let { invitation }: { invitation: Invitation } = $props();
    const path = $derived(`/admin/invitations/${invitation.id}`);
</script>

<InvitationLayout>
    <Link href="/admin/invitations" class="inline-flex min-h-11 items-center self-start text-sm font-semibold text-accent hover:underline">
        Kembali ke daftar
    </Link>
    <article class="grid max-w-xl gap-5 card p-5 sm:p-7">
        <header class="flex flex-wrap items-center justify-between gap-3">
            <h1 class="page-title min-w-0 wrap-break-word">{invitation.name}</h1>
            <CategoryBadge category={invitation.category} />
        </header>
        <dl class="grid gap-4">
            <div>
                <dt class="text-sm text-gray-600">Sub kategori</dt>
                <dd class="wrap-break-word">{invitation.sub_category || 'Belum diisi'}</dd>
            </div>
            <div>
                <dt class="text-sm text-gray-600">Nomor HP</dt>
                <dd class="wrap-break-word">{invitation.phone || 'Belum diisi'}</dd>
            </div>
            <div>
                <dt class="text-sm text-gray-600">Alamat</dt>
                <dd class="wrap-break-word whitespace-pre-wrap">{invitation.address || 'Belum diisi'}</dd>
            </div>
        </dl>
        <div class="flex flex-wrap gap-2">
            <Link href={path + '/edit'} class="button-primary">Ubah</Link>
            <Form action={path} method="delete" onBefore={() => window.confirm(`Hapus undangan untuk ${invitation.name}?`)}>
                {#snippet children({ processing })}
                    <button
                        type="submit"
                        disabled={processing}
                        class="button-danger"
                    >
                        Hapus
                    </button>
                {/snippet}
            </Form>
        </div>
    </article>
</InvitationLayout>
