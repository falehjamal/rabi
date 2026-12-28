<script lang="ts">
    import InvitationForm from '../../components/InvitationForm.svelte';
    import InvitationLayout from '../../layouts/InvitationLayout.svelte';
    import type { Invitation } from '../../types/invitation';

    let { invitation, sub_categories }: { invitation: Invitation; sub_categories: string[] } = $props();
</script>

<InvitationLayout>
    <h1 class="page-title">Ubah undangan</h1>
    <InvitationForm {invitation} {sub_categories} />
</InvitationLayout>
