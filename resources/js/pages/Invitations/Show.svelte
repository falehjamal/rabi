<script lang="ts">
    import { Form, Link } from '@inertiajs/svelte';
    import CategoryBadge from '../../components/CategoryBadge.svelte';
    import InvitationLayout from '../../layouts/InvitationLayout.svelte';
    import type { Invitation } from '../../types/invitation';

    let { invitation }: { invitation: Invitation } = $props();
    const path = $derived(`/invitations/${invitation.id}`);
</script>

<InvitationLayout>
    <Link href="/invitations" class="inline-flex min-h-11 items-center self-start text-sm font-semibold text-accent hover:underline">
        Kembali ke daftar
    </Link>
    <article class="grid max-w-xl gap-5 rounded-3xl bg-white p-5 sm:p-7">
        <header class="flex flex-wrap items-center justify-between gap-3">
            <h1 class="min-w-0 text-2xl font-semibold tracking-tight wrap-break-word sm:text-3xl">{invitation.name}</h1>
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
                        class="inline-flex min-h-11 items-center rounded-full bg-red-50 px-5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                    >
                        Hapus
                    </button>
                {/snippet}
            </Form>
        </div>
    </article>
</InvitationLayout>
