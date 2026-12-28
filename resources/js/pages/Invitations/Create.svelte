<script lang="ts">
    import InvitationForm from '../../components/InvitationForm.svelte';
    import InvitationLayout from '../../layouts/InvitationLayout.svelte';

    let { sub_categories }: { sub_categories: string[] } = $props();
</script>

<InvitationLayout>
    <h1 class="page-title">Tambah undangan</h1>
    <InvitationForm {sub_categories} />
</InvitationLayout>
