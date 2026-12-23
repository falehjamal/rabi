<script lang="ts">
    import { onMount } from 'svelte';
    import { Link, page } from '@inertiajs/svelte';
    import SiteLayout from '../../layouts/SiteLayout.svelte';
    import { directionName, distanceLabel, headingOf, offsetBetween } from '../../lib/geo';
    import type { GeoPoint, Offset } from '../../lib/geo';
    import { gate, nearbyRadius, venuePoint, venueRadius } from '../../lib/venue';
    import { createVenueScene } from '../../lib/venue-scene';
    import type { MapView, VenueScene } from '../../lib/venue-scene';

    // Safari iOS memakai properti kompas sendiri. iOS dan Chrome baru meminta izin sensor lebih dulu.
    interface CompassEvent extends DeviceOrientationEvent {
        webkitCompassHeading?: number;
    }
    interface CompassPermission {
        requestPermission?: () => Promise<PermissionState>;
    }

    const invitation = 'Nyalakan lokasi supaya karaktermu berjalan mengikuti posisimu. Posisimu tidak dikirim ke server.';

    let { place }: { place: string } = $props();

    let stage: HTMLDivElement;
    let scene: VenueScene | undefined;
    let supported = $state(true);
    let tracking = $state(false);
    let message = $state(invitation);

    let watchId: number | undefined;
    // ?coba menghitung langkah dari gerbang, supaya peta bisa dicoba tanpa datang ke lokasi.
    const trial = page.url.includes('?coba');
    let anchor: { point: GeoPoint; offset: Offset } | undefined = trial
        ? undefined
        : { point: venuePoint, offset: { x: 0, z: 0 } };
    let last: Offset | undefined;
    let walking = false;
    let compassReady = false;

    const directionsUrl = 'https://www.google.com/maps/dir/?api=1&destination=Gedung+Haji+Pati';

    onMount(() => {
        try {
            scene = createVenueScene(stage);
        } catch {
            supported = false;
        }
        return () => {
            stop();
            scene?.destroy();
        };
    });

    function start(): void {
        if (!('geolocation' in navigator)) {
            message = 'Browser ini tidak mendukung lokasi. Buka rute lewat Google Maps.';
            return;
        }
        tracking = true;
        scene?.look('guest');
        message = 'Mencari sinyal GPS…';
        void startCompass();
        watchId = navigator.geolocation.watchPosition(onPosition, onPositionError, {
            enableHighAccuracy: true,
            maximumAge: 1000,
            timeout: 20_000,
        });
    }

    function stop(): void {
        if (watchId !== undefined) navigator.geolocation.clearWatch(watchId);
        watchId = undefined;
        window.removeEventListener('deviceorientationabsolute', onCompass);
        window.removeEventListener('deviceorientation', onCompass);
        compassReady = false;
        tracking = false;
        message = invitation;
    }

    async function startCompass(): Promise<void> {
        if (!('DeviceOrientationEvent' in window)) return;
        const permission = DeviceOrientationEvent as unknown as CompassPermission;
        if (permission.requestPermission) {
            const answer = await permission.requestPermission().catch(() => 'denied' as const);
            if (answer !== 'granted' || !tracking) return;
        }
        window.addEventListener('deviceorientationabsolute', onCompass);
        window.addEventListener('deviceorientation', onCompass);
    }

    function onCompass(event: CompassEvent): void {
        let heading = event.webkitCompassHeading;
        if (heading === undefined && event.absolute && event.alpha !== null) heading = 360 - event.alpha;
        if (heading === undefined) return;
        compassReady = true;
        if (!walking) scene?.face(heading + (screen.orientation?.angle ?? 0));
    }

    function onPosition({ coords }: GeolocationPosition): void {
        anchor ??= { point: coords, offset: gate };
        const fromAnchor = offsetBetween(anchor.point, coords);
        const position = { x: anchor.offset.x + fromAnchor.x, z: anchor.offset.z + fromAnchor.z };
        const moved = last ? { x: position.x - last.x, z: position.z - last.z } : undefined;

        walking = (coords.speed ?? 0) > 0.5 && coords.heading !== null && !Number.isNaN(coords.heading);
        // Geseran di bawah 2 m hampir selalu derau GPS, bukan langkah.
        if (!last || !moved || Math.hypot(moved.x, moved.z) >= 2) {
            if (moved && !walking && !compassReady) scene?.face(headingOf(moved));
            last = position;
        }
        scene?.walkTo(last, coords.accuracy);
        if (walking && coords.heading !== null) scene?.face(coords.heading);
        message = describe(last, coords.accuracy);
    }

    function describe(position: Offset, accuracy: number): string {
        const signal = `Akurasi GPS ±${Math.round(accuracy)}\u00a0m.`;
        if (trial) return `Mode coba: langkahmu dihitung dari gerbang. ${signal}`;
        const distance = Math.hypot(position.x, position.z);
        if (distance <= venueRadius) return `Kamu sudah di area gedung. ${signal}`;
        const where = `Kamu ${distanceLabel(distance)} di sebelah ${directionName(headingOf(position))} gedung.`;
        return distance <= nearbyRadius
            ? `${where} Gerbangnya di Jl. P. Sudirman, seberang KSH.`
            : `${where} Ikuti rute Google Maps sampai dekat lokasi.`;
    }

    function onPositionError(error: GeolocationPositionError): void {
        if (error.code === error.PERMISSION_DENIED) {
            stop();
            message = 'Izin lokasi ditolak. Izinkan lokasi untuk situs ini di pengaturan browser, lalu coba lagi.';
            return;
        }
        message = 'Sinyal GPS belum didapat. Coba pindah ke tempat terbuka.';
    }
</script>

{#snippet viewButton(text: string, view: MapView)}
    <button
        type="button"
        onclick={() => scene?.look(view)}
        class="inline-flex min-h-11 items-center rounded-full bg-white px-4 text-xs font-semibold text-wedding-olive-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wedding-olive"
    >
        {text}
    </button>
{/snippet}

<SiteLayout fill>
    <header class="flex shrink-0 flex-col items-center gap-1 text-center">
        <p class="text-sm text-wedding-olive-deep">Peta lokasi</p>
        <h1 class="font-serif text-xl leading-tight">{place || 'Lokasi resepsi'}</h1>
    </header>

    <div class="relative mt-4 min-h-0 flex-1 overflow-hidden rounded-2xl bg-wedding-card">
        <div bind:this={stage} class="absolute inset-0" role="img" aria-label="Peta kartun gedung resepsi dan Kota Pati di sekitarnya"></div>
        <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener"
            class="absolute top-2 right-2 rounded-full bg-white px-2 py-0.5 text-[10px] text-wedding-ink"
        >
            © OpenStreetMap
        </a>
        {#if supported}
            <div class="absolute bottom-2 left-2 flex gap-1.5">
                {@render viewButton('Lihat semua', 'all')}
                {#if tracking}
                    {@render viewButton('Posisiku', 'guest')}
                {:else}
                    {@render viewButton('Gedung', 'hall')}
                {/if}
            </div>
        {:else}
            <p class="absolute inset-0 flex items-center justify-center p-6 text-center text-sm">
                Peta 3D tidak bisa dibuka di perangkat ini. Rute tetap bisa dibuka lewat Google Maps.
            </p>
        {/if}
    </div>

    <footer class="flex shrink-0 flex-col items-center gap-3 pt-4 text-center">
        {#if supported}
            <p class="text-sm leading-snug" aria-live="polite">{message}</p>
        {/if}
        <div class="flex w-full flex-wrap justify-center gap-2">
            {#if supported}
                <button
                    type="button"
                    onclick={tracking ? stop : start}
                    class="inline-flex min-h-11 items-center justify-center rounded-full bg-wedding-olive-deep px-5 text-sm font-semibold text-white hover:bg-wedding-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wedding-olive"
                >
                    {tracking ? 'Matikan lokasi' : 'Nyalakan lokasi'}
                </button>
            {/if}
            <a
                href={directionsUrl}
                target="_blank"
                rel="noopener"
                class="inline-flex min-h-11 items-center justify-center rounded-full border border-wedding-olive bg-white px-5 text-sm font-semibold text-wedding-olive-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wedding-olive"
            >
                Google Maps
            </a>
        </div>
        <Link
            href="/site"
            class="inline-flex min-h-11 items-center text-sm text-wedding-olive-deep underline decoration-wedding-line underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wedding-olive"
        >
            Kembali ke undangan
        </Link>
    </footer>
</SiteLayout>
