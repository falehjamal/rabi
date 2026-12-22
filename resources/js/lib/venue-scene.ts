import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { distanceLabel } from './geo';
import type { Offset } from './geo';
import { edgeDistance, gate, mapRadius, places } from './venue';
import { add, ball, colors, createMap, cylinder, disposeMaterials, rotationFor } from './venue-models';

export interface VenueScene {
    walkTo(position: Offset, accuracy: number): void;
    face(heading: number): void;
    showAll(all: boolean): void;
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
const overviewFocus = new THREE.Vector3(-60, 0, -80);
const overviewOrbit = new THREE.Spherical().setFromVector3(new THREE.Vector3(485, 386, 42));

// Karakter digambar terakhir di lapisan sendiri, supaya tidak hilang saat GPS meleset ke dalam bangunan.
const guestLayer = 1;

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

    const { map, hallTop } = createMap();
    scene.add(map, hallTop);
    const minorTags: CSS2DObject[] = [];
    for (const place of places) {
        const tag = label(place.name, place.major ? 'major' : 'minor');
        tag.position.set(place.x, place.height, place.z);
        scene.add(tag);
        if (!place.major) minorTags.push(tag);
    }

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

    const camera = new THREE.PerspectiveCamera(45, 1, 2, 2400);
    camera.position.setFromSpherical(overviewOrbit).add(overviewFocus);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.minDistance = 18;
    controls.maxDistance = 1050;
    controls.maxPolarAngle = Math.PI * 0.44;
    controls.target.copy(overviewFocus);

    const destination = start.clone();
    let facing = guest.rotation.y;
    let area: 'far' | 'near' | undefined;
    let view: 'all' | 'far' | 'near' = 'all';
    let all = false;
    let guided = false;
    const aim = () => {
        view = all || !area ? 'all' : area;
        guided = true;
    };
    controls.addEventListener('start', () => (guided = false));

    const resize = new ResizeObserver(() => {
        const { clientWidth: width, clientHeight: height } = container;
        if (!width || !height) return;
        renderer.setSize(width, height);
        labels.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
    });
    resize.observe(container);

    const timer = new THREE.Timer();
    const step = new THREE.Vector3();
    const orbit = new THREE.Spherical();
    const goal = new THREE.Spherical();
    let stride = 0;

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
        guest.scale.setScalar(THREE.MathUtils.clamp(camera.position.distanceTo(guest.position) / 45, 1.5, 10));
        accuracyRing.position.x = guest.position.x;
        accuracyRing.position.z = guest.position.z;

        if (view === 'near') step.copy(guest.position);
        else if (view === 'far') step.copy(destination).multiplyScalar(farFocus);
        else step.copy(overviewFocus);
        step.sub(controls.target).multiplyScalar(ease);
        controls.target.add(step);
        camera.position.add(step);
        if (guided) {
            orbit.setFromVector3(step.copy(camera.position).sub(controls.target));
            if (view === 'near') {
                orbit.radius = THREE.MathUtils.lerp(orbit.radius, followDistance, ease);
            } else {
                if (view === 'far') {
                    goal.set(destination.length() * farZoom, farTilt, Math.atan2(destination.x, destination.z));
                } else goal.copy(overviewOrbit);
                const swivel = goal.theta - orbit.theta;
                orbit.theta += Math.atan2(Math.sin(swivel), Math.cos(swivel)) * ease;
                orbit.phi = THREE.MathUtils.lerp(orbit.phi, goal.phi, ease);
                orbit.radius = THREE.MathUtils.lerp(orbit.radius, goal.radius, ease);
            }
            camera.position.setFromSpherical(orbit).add(controls.target);
        }
        controls.update();
        hallTop.visible = camera.position.length() > roofDistance;
        for (const tag of minorTags) tag.visible = camera.position.distanceTo(tag.position) < labelDistance;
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
            const edge = edgeDistance(position);
            const inside = distance <= edge;
            name.element.textContent = `Kamu · ${distanceLabel(distance)}`;
            destination.set(position.x, 0, position.z).clampLength(0, edge - 5);
            accuracyRing.scale.setScalar(Math.min(accuracy, mapRadius));
            accuracyRing.visible = inside;
            const next = inside ? 'near' : 'far';
            if (area === next) return;
            area = next;
            aim();
        },
        face(heading) {
            facing = rotationFor(heading);
        },
        showAll(value) {
            all = value;
            aim();
        },
        destroy() {
            renderer.setAnimationLoop(null);
            resize.disconnect();
            controls.dispose();
            scene.traverse((object) => {
                if (object instanceof THREE.Mesh) (object.geometry as THREE.BufferGeometry).dispose();
            });
            accuracyRing.material.dispose();
            disposeMaterials();
            renderer.dispose();
            container.replaceChildren();
        },
    };
}
