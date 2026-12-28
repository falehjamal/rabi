<script lang="ts" module>
    const paths = {
        guests: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 19.5c0-3 2.9-5 6.5-5s6.5 2 6.5 5M15.5 4.3a3.5 3.5 0 0 1 0 6.4M17.5 14.9c2.4.6 4 2.3 4 4.6',
        budget: 'M5 3.5h14v17l-2.3-1.5-2.4 1.5-2.3-1.5-2.3 1.5L7.3 19 5 20.5ZM8.5 8h7M8.5 12h7',
        schedule: 'M4 6.5a1.5 1.5 0 0 1 1.5-1.5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5ZM4 9.5h16M8 3v4M16 3v4M8 13h8M8 16.5h5',
        tasks: 'm3.5 6.5 1.5 1.5 3-3M3.5 16.5 5 18l3-3M11.5 7h9M11.5 17h9',
        logout: 'M14 4H5.5v16H14M10 12h10.5M17 8.5l3.5 3.5-3.5 3.5',
        plus: 'M12 5v14M5 12h14',
        next: 'm9.5 6 6 6-6 6',
    };

    export type IconName = keyof typeof paths;
</script>

<script lang="ts">
    let { name, class: size = 'size-5' }: { name: IconName; class?: string } = $props();
</script>

<svg
    viewBox="0 0 24 24"
    class="shrink-0 {size}"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
>
    <path d={paths[name]} />
</svg>
