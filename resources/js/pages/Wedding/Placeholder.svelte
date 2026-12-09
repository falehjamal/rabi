<script lang="ts">
    import InvitationLayout from '../../layouts/InvitationLayout.svelte';

    const sections = {
        rab: { title: 'RAB', description: 'Rencana anggaran biaya akan ditambahkan di sini.' },
        rundown: { title: 'Rundown', description: 'Susunan acara akan ditambahkan di sini.' },
    };

    let { section }: { section: keyof typeof sections } = $props();
    const content = $derived(sections[section]);
</script>

<InvitationLayout>
    <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">{content.title}</h1>
    <p class="rounded-2xl bg-white p-4 text-sm text-gray-600">{content.description}</p>
</InvitationLayout>
