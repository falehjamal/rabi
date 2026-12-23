import * as THREE from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { createCity, createLandmark } from './city-models';
import { distanceLabel } from './geo';
import type { Offset } from './geo';
import { pixelSize } from './map-roads';
import { edgeDistance, gate, insideMap, landmarks, mapBounds, places } from './venue';
import { add, ball, colors, createMap, cylinder, disposeMaterials, rotationFor } from './venue-models';

export type MapView = 'all' | 'hall' | 'guest';

export interface VenueScene {
    walkTo(position: Offset, accuracy: number): void;
    face(heading: number): void;
    look(view: MapView): void;
    destroy(): void;
}

// Jarak kamera dalam meter: atap gedung terbuka, label kecil muncul, dan jarak saat mengikuti tamu.
const roofDistance = 120;
const labelDistance = 260;
const followDistance = 75;

// Tamu di luar peta berdiri di tepinya. Kamera di belakangnya menghadap gedung, jadi keduanya tetap terlihat.
const farZoom = 1.45;
const farTilt = 0.925;
const farFocus = 0.58;

// Pandangan awal: gedung, KSH, Dishub, dan rumah mempelai wanita terlihat sekaligus.
const hallFocus = new THREE.Vector3(-60, 0, -80);
const hallOrbit = new THREE.Spherical().setFromVector3(new THREE.Vector3(485, 386, 42));

// Pandangan seluruh kota, dengan utara di atas.
const cityWidth = mapBounds.east - mapBounds.west;
const cityDepth = mapBounds.south - mapBounds.north;
const cityFocus = new THREE.Vector3((mapBounds.west + mapBounds.east) / 2, 0, (mapBounds.north + mapBounds.south) / 2);
const cityTilt = 0.5;

// Sejauh ini gedung dan bangunan penting mulai membesar, supaya tetap terlihat di peta seluruh kota.
// Jarak mulainya sebanding dengan ukuran model, jadi dari jauh semuanya tampak hampir sama besar.
const hallGrowth = 800;
const landmarkGrowth = 24;
const landmarkReach = 5000;

// Karakter tamu baru tampil di peta kota setelah posisinya diketahui.
const placeholderDistance = 1500;

// Lingkaran akurasi GPS tidak digambar lebih besar dari ini, dalam meter.
const maxAccuracy = 520;

// Karakter digambar terakhir di lapisan sendiri, supaya tidak hilang saat GPS meleset ke dalam bangunan.
const guestLayer = 1;

interface Sign {
    tag: CSS2DObject;
    reach: number;
}

function label(text: string, look: 'guest' | 'major' | 'minor'): CSS2DObject {
    const element = document.createElement('span');
    element.textContent = text;
    element.className = {
        guest: 'whitespace-nowrap rounded-full bg-orange-700 px-2 py-0.5 text-xs font-semibold text-white',
        major: 'rounded-full bg-wedding-olive-deep px-2.5 py-1 text-xs font-semibold text-white',
        minor: 'rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-wedding-ink',
    }[look];
    const tag = new CSS2DObject(element);
    tag.center.set(0.5, 1);
    return tag;
}

function limb(parent: THREE.Object3D, color: string, radius: number, length: number, x: number, y: number) {
    const joint = new THREE.Group();
    joint.position.set(x, y, 0);
    add(joint, new THREE.CapsuleGeometry(radius, length, 4, 8), color, [0, -length / 2, 0]);
    parent.add(joint);
    return joint;
}

function createGuest() {
    const guest = new THREE.Group();
    const body = new THREE.Group();
    guest.add(body);
    const legs = [-0.32, 0.32].map((x) => limb(body, colors.trousers, 0.25, 0.8, x, 1.15));
    const arms = [-0.82, 0.82].map((x) => limb(body, colors.shirt, 0.2, 0.9, x, 2.2));
    cylinder(body, colors.shirt, [0.55, 0.75, 1.4], [0, 1.75, 0]);
    ball(body, colors.skin, 0.85, [0, 3.15, 0]);
    add(body, new THREE.SphereGeometry(0.92, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), colors.hair, [0, 3.25, -0.08]);
    for (const x of [-0.3, 0.3]) ball(body, colors.hair, 0.1, [x, 3.08, 0.8]);
    const name = label('Kamu', 'guest');
    name.position.y = 4.6;
    name.renderOrder = 1;
    guest.add(name);
    return { guest, name, body, legs, arms };
}

export function createVenueScene(container: HTMLElement): VenueScene {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(colors.sky);
    renderer.autoClear = false;
    renderer.domElement.className = 'block';
    const labels = new CSS2DRenderer();
    labels.domElement.className = 'pointer-events-none absolute inset-0';
    container.append(renderer.domElement, labels.domElement);

    const scene = new THREE.Scene();
    const daylight = new THREE.HemisphereLight('#ffffff', '#c4cfae', 2);
    const sun = new THREE.DirectionalLight('#fff6e6', 1.9);
    sun.position.set(-60, 60, 25);
    for (const light of [daylight, sun]) light.layers.enable(guestLayer);
    scene.add(daylight, sun);

    const { map, hall, hallTop } = createMap();
    scene.add(map, hall, hallTop);
    // Urutannya prioritas: label yang bertabrakan dengan label di atasnya disembunyikan.
    const signs: Sign[] = [];
    const addSign = (text: string, look: 'major' | 'minor', x: number, y: number, z: number, reach: number) => {
        const tag = label(text, look);
        tag.position.set(x, y, z);
        scene.add(tag);
        signs.push({ tag, reach });
        return tag;
    };
    const growing: { models: THREE.Object3D[]; tag: CSS2DObject; height: number; from: number }[] = [];
    const [venue, ...neighbours] = places;
    const venueTag = addSign(venue.name, 'major', venue.x, venue.height, venue.z, Infinity);
    growing.push({ models: [hall, hallTop], tag: venueTag, height: venue.height, from: hallGrowth });
    for (const { name: text, kind, x, z, heading, height, size, far } of landmarks) {
        const model = createLandmark(kind);
        model.position.set(x, 0, z);
        model.rotation.y = rotationFor(heading);
        scene.add(model);
        const tag = addSign(text, 'minor', x, height, z, far ? Infinity : landmarkReach);
        if (far) growing.push({ models: [model], tag, height, from: size * landmarkGrowth });
    }
    for (const { name: text, major, x, z, height } of neighbours) {
        addSign(text, major ? 'major' : 'minor', x, height, z, major ? landmarkReach : labelDistance);
    }

    let destroyed = false;
    void import('./city.json').then(({ default: city }) => {
        if (destroyed) return;
        scene.add(createCity(city));
        for (const { name: text, x, z, reach } of city.names) addSign(text, 'minor', x, 2, z, reach);
    });

    const { guest, name, body, legs, arms } = createGuest();
    const start = new THREE.Vector3(gate.x, 0, gate.z);
    guest.position.copy(start);
    guest.rotation.y = rotationFor(140);
    guest.traverse((part) => part.layers.set(guestLayer));
    scene.add(guest);

    const accuracyRing = new THREE.Mesh(
        new THREE.CircleGeometry(1, 48),
        new THREE.MeshBasicMaterial({ color: colors.shirt, transparent: true, opacity: 0.18, depthWrite: false }),
    );
    accuracyRing.rotation.x = -Math.PI / 2;
    accuracyRing.position.y = 0.7;
    accuracyRing.visible = false;
    scene.add(accuracyRing);

    const camera = new THREE.PerspectiveCamera(45, 1, 2, 40_000);
    camera.position.setFromSpherical(hallOrbit).add(hallFocus);
    const controls = new MapControls(camera, renderer.domElement);
    controls.minDistance = 18;
    controls.maxDistance = 20_000;
    controls.maxPolarAngle = Math.PI * 0.44;
    controls.target.copy(hallFocus);

    const halfView = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

    const destination = start.clone();
    let facing = guest.rotation.y;
    let area: 'far' | 'near' | undefined;
    let view: MapView = 'hall';
    // following: kamera mengikuti fokus sampai peta digeser. guided: sudut dan jaraknya juga diatur sampai disentuh.
    let following = true;
    let guided = false;
    const held = controls.target.clone();
    const aim = () => {
        following = true;
        guided = true;
    };
    controls.addEventListener('start', () => (guided = false));

    const resize = new ResizeObserver(() => {
        const { clientWidth: width, clientHeight: height } = container;
        if (!width || !height) return;
        renderer.setSize(width, height);
        labels.setSize(width, height);
        camera.aspect = width / height;
        pixelSize.value = (2 * halfView) / height;
    });
    resize.observe(container);

    const timer = new THREE.Timer();
    const step = new THREE.Vector3();
    const orbit = new THREE.Spherical();
    const goal = new THREE.Spherical();
    let stride = 0;

    function arrangeSigns(): void {
        const { clientWidth: width, clientHeight: height } = container;
        const shown: { x: number; y: number; half: number }[] = [];
        const fits = (tag: CSS2DObject, position: THREE.Vector3) => {
            const { x, y, z } = position.project(camera);
            if (z > 1 || Math.abs(x) > 1) return false;
            const half = tag.element.textContent.length * 3 + 10;
            // Label di dekat tepi digeser ke dalam supaya tidak terpotong.
            const room = Math.max(0, width / 2 - half);
            const at = (x * width) / 2;
            const box = { x: THREE.MathUtils.clamp(at, -room, room), y: (y * height) / 2, half };
            tag.center.x = 0.5 - (box.x - at) / (half * 2);
            const clear = shown.every(
                (other) => Math.abs(other.x - box.x) > other.half + half || Math.abs(other.y - box.y) > 28,
            );
            if (clear) shown.push(box);
            return clear;
        };
        // Sebelum lokasi dinyalakan karakter hanya contoh, jadi labelnya mengalah pada label tempat.
        const located = area !== undefined;
        if (located) fits(name, name.getWorldPosition(step));
        for (const { tag, reach } of signs) {
            tag.visible = camera.position.distanceTo(tag.position) < reach && fits(tag, step.copy(tag.position));
        }
        name.visible = located || (guest.visible && fits(name, name.getWorldPosition(step)));
    }

    renderer.setAnimationLoop((time) => {
        timer.update(time);
        const delta = Math.min(timer.getDelta(), 0.1);
        const ease = 1 - Math.exp(-2.5 * delta);

        const walking = guest.position.distanceTo(destination) > 0.4;
        guest.position.lerp(destination, ease);
        const turn = facing - guest.rotation.y;
        guest.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-8 * delta));

        stride = walking ? stride + delta * 9 : 0;
        const swing = Math.sin(stride) * 0.7;
        legs[0].rotation.x = arms[1].rotation.x = swing;
        legs[1].rotation.x = arms[0].rotation.x = -swing;
        body.position.y = Math.abs(Math.sin(stride)) * 0.18;
        const guestDistance = camera.position.distanceTo(guest.position);
        guest.scale.setScalar(Math.max(THREE.MathUtils.clamp(guestDistance / 45, 1.5, 10), guestDistance / 110));
        guest.visible = area !== undefined || guestDistance < placeholderDistance;
        accuracyRing.position.x = guest.position.x;
        accuracyRing.position.z = guest.position.z;

        // Fokus yang berubah sejak frame terakhir berarti peta digeser atau diperbesar ke titik lain.
        if (!controls.target.equals(held)) following = false;
        const focus = view === 'guest' ? (area ?? 'hall') : view;
        if (focus === 'near') step.copy(guest.position);
        else if (focus === 'far') step.copy(destination).multiplyScalar(farFocus);
        else step.copy(focus === 'all' ? cityFocus : hallFocus);
        if (following) step.sub(controls.target).multiplyScalar(ease);
        else {
            step.copy(controls.target);
            step.x = THREE.MathUtils.clamp(step.x, mapBounds.west, mapBounds.east);
            step.z = THREE.MathUtils.clamp(step.z, mapBounds.north, mapBounds.south);
            step.sub(controls.target);
        }
        controls.target.add(step);
        camera.position.add(step);
        orbit.setFromVector3(step.copy(camera.position).sub(controls.target));
        if (guided) {
            if (focus === 'near') {
                orbit.radius = THREE.MathUtils.lerp(orbit.radius, followDistance, ease);
            } else {
                if (focus === 'far') {
                    goal.set(destination.length() * farZoom, farTilt, Math.atan2(destination.x, destination.z));
                } else if (focus === 'all') {
                    goal.set((0.54 * Math.max(cityWidth / camera.aspect, cityDepth)) / halfView, cityTilt, 0);
                } else goal.copy(hallOrbit);
                const swivel = goal.theta - orbit.theta;
                orbit.theta += Math.atan2(Math.sin(swivel), Math.cos(swivel)) * ease;
                orbit.phi = THREE.MathUtils.lerp(orbit.phi, goal.phi, ease);
                orbit.radius = THREE.MathUtils.lerp(orbit.radius, goal.radius, ease);
            }
            camera.position.setFromSpherical(orbit).add(controls.target);
        }
        controls.zoomToCursor = focus !== 'near' || !following;
        // Bidang dekat ikut jarak kamera, supaya jalan dan lahan yang berimpit tidak berkedip saat dilihat dari jauh.
        camera.near = Math.max(2, orbit.radius * 0.1);
        camera.updateProjectionMatrix();
        controls.update();
        held.copy(controls.target);
        for (const { models, tag, height, from } of growing) {
            const scale = Math.max(1, camera.position.distanceTo(models[0].position) / from);
            for (const model of models) model.scale.setScalar(scale);
            tag.position.y = height * scale;
        }
        hallTop.visible = camera.position.length() > roofDistance;
        arrangeSigns();
        renderer.clear();
        camera.layers.set(0);
        renderer.render(scene, camera);
        renderer.clearDepth();
        camera.layers.set(guestLayer);
        renderer.render(scene, camera);
        camera.layers.enable(0);
        labels.render(scene, camera);
    });

    return {
        walkTo(position, accuracy) {
            const distance = Math.hypot(position.x, position.z);
            const inside = insideMap(position);
            name.element.textContent = `Kamu · ${distanceLabel(distance)}`;
            destination.set(position.x, 0, position.z);
            if (!inside) destination.setLength(edgeDistance(position) - 5);
            accuracyRing.scale.setScalar(Math.min(accuracy, maxAccuracy));
            accuracyRing.visible = inside;
            const next = inside ? 'near' : 'far';
            if (area === next) return;
            area = next;
            if (view === 'guest') aim();
        },
        face(heading) {
            facing = rotationFor(heading);
        },
        look(next) {
            view = next;
            aim();
        },
        destroy() {
            destroyed = true;
            renderer.setAnimationLoop(null);
            resize.disconnect();
            controls.dispose();
            scene.traverse((object) => {
                if (object instanceof THREE.InstancedMesh) object.dispose();
                if (!(object instanceof THREE.Mesh)) return;
                (object.geometry as THREE.BufferGeometry).dispose();
                (object.material as THREE.Material).dispose();
            });
            disposeMaterials();
            renderer.dispose();
            container.replaceChildren();
        },
    };
}
