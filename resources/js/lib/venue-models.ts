import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Offset } from './geo';
// Diolah dari OpenStreetMap (ODbL), radius mapRadius dari mapCenter. Jalannya asli, tetapi sebagian besar rumah
// di perumahan dan letak pohon adalah perkiraan, karena belum dipetakan di sana.
import surroundings from './surroundings.json';
import { brideHome, gate, mapCenter, mapRadius, venueHeading } from './venue';

export type Vector = [number, number, number];

export const colors = {
    sky: '#e3ece0',
    ground: '#c9d8ac',
    grass: '#b7c795',
    scrub: '#a3b97e',
    field: '#dcd796',
    road: '#7f7f7c',
    lane: '#b3b1a8',
    paved: '#c8c5bb',
    court: '#d8cdbb',
    line: '#f7f3ea',
    cream: '#fbf4e2',
    wall: '#f3ecdf',
    office: '#e9e2d0',
    officeRoof: '#b9a68c',
    beam: '#8a97a3',
    pane: '#6f8796',
    floor: '#eef0ec',
    hallRoof: '#bfc4c2',
    dome: '#2fa3b4',
    mosqueRoof: '#cf5a3c',
    mosqueCrown: '#b74a30',
    glass: '#55b4bb',
    flatRoof: '#d3dbd8',
    red: '#d0463c',
    dishub: '#4a88cf',
    sign: '#2b2d33',
    carpet: '#b5553f',
    wood: '#a9825a',
    leaf: '#7f9a5b',
    leafDeep: '#668048',
    janur: '#ecc94f',
    home: '#a5cf9c',
    homeTrim: '#4f9a72',
    homeRoof: '#a65a40',
    blossom: '#e9a6a0',
    skin: '#e8b48c',
    hair: '#33291f',
    shirt: '#e07a3f',
    trousers: '#3b3a45',
};

const houseRoofs = ['#c4694a', '#b9593f', '#cf7f5c', '#a9614a'];
const carColors = [colors.line, colors.red, colors.pane, colors.janur, colors.trousers];

const materials = new Map<string, THREE.MeshLambertMaterial>();

function paint(color: string): THREE.MeshLambertMaterial {
    let material = materials.get(color);
    if (!material) {
        material = new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide });
        materials.set(color, material);
    }
    return material;
}

export function disposeMaterials(): void {
    for (const material of materials.values()) material.dispose();
    materials.clear();
}

export function add(
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    color: string,
    position: Vector = [0, 0, 0],
): THREE.Mesh {
    const mesh = new THREE.Mesh(geometry, paint(color));
    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
}

function box(parent: THREE.Object3D, color: string, size: Vector, position: Vector): THREE.Mesh {
    return add(parent, new THREE.BoxGeometry(...size), color, position);
}

export function cylinder(
    parent: THREE.Object3D,
    color: string,
    [top, bottom, height]: Vector,
    position: Vector,
    sides = 12,
): THREE.Mesh {
    return add(parent, new THREE.CylinderGeometry(top, bottom, height, sides), color, position);
}

export function ball(parent: THREE.Object3D, color: string, radius: number, position: Vector, detail = 2): THREE.Mesh {
    return add(parent, new THREE.IcosahedronGeometry(radius, detail), color, position);
}

function halfBall(parent: THREE.Object3D, color: string, radius: number, position: Vector): THREE.Mesh {
    return add(parent, new THREE.SphereGeometry(radius, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), color, position);
}

// Model menghadap selatan (z positif) pada rotasi nol.
export function rotationFor(heading: number): number {
    return ((180 - heading) * Math.PI) / 180;
}

function site(parent: THREE.Object3D, { x, z }: Offset, heading: number): THREE.Group {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotationFor(heading);
    parent.add(group);
    return group;
}

// Ratusan mesh kecil digabung per warna supaya ringan digambar di ponsel.
function bake(source: THREE.Group): THREE.Group {
    source.updateMatrixWorld(true);
    const byMaterial = new Map<THREE.Material, THREE.BufferGeometry[]>();
    source.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        const original = object.geometry as THREE.BufferGeometry;
        const geometry = original.index ? original.toNonIndexed() : original.clone();
        geometry.deleteAttribute('uv');
        geometry.applyMatrix4(object.matrixWorld);
        original.dispose();
        const material = object.material as THREE.Material;
        const group = byMaterial.get(material);
        if (group) group.push(geometry);
        else byMaterial.set(material, [geometry]);
    });
    const baked = new THREE.Group();
    for (const [material, geometries] of byMaterial) {
        baked.add(new THREE.Mesh(mergeGeometries(geometries), material));
        for (const geometry of geometries) geometry.dispose();
    }
    return baked;
}

function readPoints(text: string): Offset[] {
    return text.split(' ').map((pair) => {
        const [x, z] = pair.split(',').map(Number);
        return { x, z };
    });
}

function middle(ring: Offset[]): Offset {
    const sum = ring.reduce((total, { x, z }) => ({ x: total.x + x, z: total.z + z }));
    return { x: sum.x / ring.length, z: sum.z / ring.length };
}

function outline(ring: Offset[]): THREE.Shape {
    return new THREE.Shape(ring.map(({ x, z }) => new THREE.Vector2(x, -z)));
}

function slab(parent: THREE.Object3D, color: string, ring: Offset[], y: number, height: number): void {
    const geometry = new THREE.ExtrudeGeometry(outline(ring), { depth: height, bevelEnabled: false });
    add(parent, geometry.rotateX(-Math.PI / 2), color, [0, y, 0]);
}

function flat(parent: THREE.Object3D, color: string, ring: Offset[], y: number): void {
    add(parent, new THREE.ShapeGeometry(outline(ring)).rotateX(-Math.PI / 2), color, [0, y, 0]);
}

function ribbon(parent: THREE.Object3D, color: string, line: Offset[], width: number, y: number): void {
    for (let index = 1; index < line.length; index++) {
        const from = line[index - 1];
        const to = line[index];
        const length = Math.hypot(to.x - from.x, to.z - from.z);
        const strip = new THREE.PlaneGeometry(length, width).rotateX(-Math.PI / 2);
        add(parent, strip, color, [(from.x + to.x) / 2, y, (from.z + to.z) / 2]).rotation.y = -Math.atan2(
            to.z - from.z,
            to.x - from.x,
        );
        add(parent, new THREE.CircleGeometry(width / 2, 10).rotateX(-Math.PI / 2), color, [to.x, y, to.z]);
    }
}

function faces(parent: THREE.Object3D, color: string, corners: Vector[][]): void {
    const positions = corners.flatMap((face) => face.slice(2).flatMap((_, i) => [face[0], face[i + 1], face[i + 2]]));
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions.flat(), 3));
    geometry.computeVertexNormals();
    add(parent, geometry, color);
}

// Atap limas dari denah segi empat, dengan bubungan sejajar sisi panjang.
function hipRoof(parent: THREE.Object3D, color: string, ring: Offset[], y: number, rise: number, eave = 0.7): void {
    const center = middle(ring);
    const wide = ring.map(({ x, z }): Vector => {
        const reach = 1 + eave / (Math.hypot(x - center.x, z - center.z) || 1);
        return [center.x + (x - center.x) * reach, y, center.z + (z - center.z) * reach];
    });
    const size = (a: Vector, b: Vector) => Math.hypot(a[0] - b[0], a[2] - b[2]);
    if (size(wide[0], wide[1]) < size(wide[1], wide[2])) wide.push(wide.shift() as Vector);
    const [a, b, c, d] = wide;
    const inset = Math.min(0.5, size(b, c) / size(a, b) / 2);
    const left: Vector = [(a[0] + d[0]) / 2, y + rise, (a[2] + d[2]) / 2];
    const right: Vector = [(b[0] + c[0]) / 2, y + rise, (b[2] + c[2]) / 2];
    const mix = (from: Vector, to: Vector): Vector => [
        from[0] + (to[0] - from[0]) * inset,
        y + rise,
        from[2] + (to[2] - from[2]) * inset,
    ];
    const start = mix(left, right);
    const end = mix(right, left);
    faces(parent, color, [
        [a, start, end, b],
        [b, end, c],
        [c, end, start, d],
        [d, start, a],
    ]);
}

function rectangle(width: number, depth: number): Offset[] {
    return [
        { x: -width / 2, z: -depth / 2 },
        { x: width / 2, z: -depth / 2 },
        { x: width / 2, z: depth / 2 },
        { x: -width / 2, z: depth / 2 },
    ];
}

function addTree(parent: THREE.Object3D, x: number, z: number, size: number): void {
    cylinder(parent, colors.wood, [0.3 * size, 0.45 * size, 3 * size], [x, 1.5 * size, z], 5);
    ball(parent, colors.leaf, 2.4 * size, [x, 4.4 * size, z], 1);
    ball(parent, colors.leafDeep, 1.6 * size, [x + 1.2 * size, 3.7 * size, z + 0.8 * size], 1);
}

function addCar(parent: THREE.Object3D, color: string, position: Offset, heading: number): void {
    const car = site(parent, position, heading);
    box(car, color, [1.9, 0.9, 4.4], [0, 0.95, 0]);
    box(car, colors.pane, [1.7, 0.8, 2.3], [0, 1.75, -0.2]);
    for (const end of [-1.4, 1.4]) box(car, colors.trousers, [2, 0.7, 0.8], [0, 0.45, end]);
}

function addTruck(parent: THREE.Object3D, color: string, position: Offset, heading: number): void {
    const truck = site(parent, position, heading);
    box(truck, color, [2.5, 2.7, 6.5], [0, 2.3, -1.2]);
    box(truck, colors.line, [2.4, 2.1, 1.9], [0, 1.95, 3.2]);
    box(truck, colors.pane, [2.2, 0.8, 0.2], [0, 2.4, 4.2]);
    for (const end of [-3, 0, 3]) box(truck, colors.trousers, [2.6, 0.9, 1], [0, 0.5, end]);
}

function addFlag(parent: THREE.Object3D, x: number, z: number): void {
    cylinder(parent, colors.line, [0.12, 0.12, 10], [x, 5, z], 6);
    box(parent, colors.red, [2.8, 0.9, 0.1], [x + 1.5, 9.4, z]);
    box(parent, colors.line, [2.8, 0.9, 0.1], [x + 1.5, 8.5, z]);
}

function addJanur(parent: THREE.Object3D, x: number, lean: number): void {
    const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(x, 0, 0),
        new THREE.Vector3(x, 10, 0),
        new THREE.Vector3(x + lean * 4, 8.6, 0),
    );
    add(parent, new THREE.TubeGeometry(curve, 12, 0.16, 6), colors.janur);
    for (const step of [0.6, 0.75, 0.9, 1]) {
        const { x: tipX, y } = curve.getPoint(step);
        add(parent, new THREE.ConeGeometry(0.4, 1.8, 5), colors.janur, [tipX, y - 0.9, 0]).rotation.z = Math.PI;
    }
}

function addLand(map: THREE.Group): void {
    cylinder(map, colors.ground, [mapRadius, mapRadius, 2], [mapCenter.x, -1, mapCenter.z], 96);
    const kinds: Record<string, [string, number]> = {
        field: [colors.field, 0.05],
        grass: [colors.grass, 0.08],
        wood: [colors.scrub, 0.11],
        paved: [colors.paved, 0.14],
        court: [colors.court, 0.23],
    };
    for (const area of surroundings.areas) flat(map, kinds[area.kind][0], readPoints(area.ring), kinds[area.kind][1]);

    for (const road of surroundings.roads) {
        const line = readPoints(road.line);
        ribbon(map, road.main ? colors.road : colors.lane, line, road.width, road.main ? 0.2 : 0.17);
        if (road.main) addDashes(map, line);
    }
    for (const tree of surroundings.trees.split(' ')) {
        const [x, z, size] = tree.split(',').map(Number);
        addTree(map, x, z, size);
    }
}

function addDashes(map: THREE.Group, line: Offset[]): void {
    for (let index = 1; index < line.length; index++) {
        const from = line[index - 1];
        const to = line[index];
        const length = Math.hypot(to.x - from.x, to.z - from.z);
        for (let at = 5; at < length - 2; at += 10) {
            const x = from.x + ((to.x - from.x) * at) / length;
            const z = from.z + ((to.z - from.z) * at) / length;
            const dash = new THREE.PlaneGeometry(4, 0.35).rotateX(-Math.PI / 2);
            add(map, dash, colors.line, [x, 0.24, z]).rotation.y = -Math.atan2(to.z - from.z, to.x - from.x);
        }
    }
}

function addBuildings(map: THREE.Group): void {
    surroundings.buildings.forEach(({ kind, height, ring: text }, index) => {
        const ring = readPoints(text);
        const center = middle(ring);
        if (kind === 'hospital') {
            const floors = Math.max(2, Math.round(height / 3.4));
            const floor = height / floors;
            for (let level = 0; level < floors; level++) {
                slab(map, colors.line, ring, level * floor, floor * 0.45);
                slab(map, colors.glass, ring, (level + 0.45) * floor, floor * 0.55);
            }
            slab(map, colors.flatRoof, ring, height, 0.9);
            for (const corner of [0, Math.floor(ring.length / 2)]) {
                const x = (ring[corner].x + center.x * 2) / 3;
                const z = (ring[corner].z + center.z * 2) / 3;
                box(map, colors.line, [4, 1.8, 3], [x, height + 1.8, z]);
            }
            return;
        }
        const office = kind === 'office';
        slab(map, office ? colors.office : colors.wall, ring, 0, height);
        const roof = office ? colors.officeRoof : houseRoofs[index % houseRoofs.length];
        if (ring.length === 4) hipRoof(map, roof, ring, height, office ? 3.5 : 2.4);
        else slab(map, roof, ring, height, 0.6);
    });
}

function addHospitalDetails(map: THREE.Group): void {
    const cross = site(map, { x: -52, z: -124 }, 135);
    box(cross, colors.line, [6, 6, 0.8], [0, 23, 0]);
    box(cross, colors.red, [4.4, 1.4, 1.2], [0, 23, 0]);
    box(cross, colors.red, [1.4, 4.4, 1.2], [0, 23, 0]);

    const stop = site(map, { x: -29, z: -93 }, 140);
    box(stop, colors.glass, [9, 0.4, 3.4], [0, 3.6, 0]);
    box(stop, colors.wood, [7, 0.4, 0.9], [0, 0.9, -0.9]);
    for (const x of [-4, 4]) box(stop, colors.line, [0.3, 3.6, 0.3], [x, 1.8, -1.2]);

    for (let index = 0; index < 9; index++) {
        addCar(map, carColors[index % 5], { x: -138 + index * 4.6, z: -52 - index * 1.1 }, 165);
    }
    for (let index = 0; index < 6; index++) {
        addCar(map, carColors[(index + 2) % 5], { x: -52 + index * 3.1, z: -106 - index * 2.6 }, 320);
    }
}

function addDishub(map: THREE.Group): void {
    const office = site(map, { x: 123.5, z: -152 }, 317);
    box(office, colors.dishub, [43, 7.6, 14], [0, 3.8, 0]);
    box(office, colors.line, [43.6, 0.6, 14.6], [0, 3.9, 0]);
    for (let x = -19; x <= 19; x += 4.75) {
        box(office, colors.line, [2.6, 1.8, 0.4], [x, 5.9, 7]);
        box(office, colors.line, [2.6, 2, 0.4], [x, 1.9, 7]);
        box(office, colors.line, [2.6, 1.8, 0.4], [x, 5.9, -7]);
    }
    hipRoof(office, colors.mosqueRoof, rectangle(44, 15), 7.6, 4.5, 1.4);
    box(office, colors.sign, [9, 2.6, 0.8], [0, 2.2, 12]);
    box(office, colors.janur, [6.5, 1, 1], [0, 2.4, 12]);
    addFlag(office, -14, 11);

    addTruck(map, colors.dishub, { x: 58, z: -82 }, 75);
    addTruck(map, colors.janur, { x: 41, z: -88 }, 120);
    addTruck(map, colors.mosqueRoof, { x: 70, z: -77 }, 85);
}

function addMosque(map: THREE.Group): void {
    const mosque = site(map, { x: -32, z: -8 }, 27);
    box(mosque, colors.court, [25, 0.5, 26], [0, 0.25, 0]);
    box(mosque, colors.line, [24, 0.5, 25], [0, 4.4, 0]);
    for (const x of [-11, -4, 4, 11]) box(mosque, colors.beam, [0.5, 4, 0.5], [x, 2.2, 12]);
    box(mosque, colors.cream, [17, 5, 17], [2.5, 2.5, -3]);
    const tiers: [string, number, number, number, number][] = [
        [colors.mosqueRoof, 10.5, 6, 3, 6.4],
        [colors.mosqueCrown, 6.8, 0.2, 4.8, 11.7],
    ];
    for (const [color, bottom, top, height, y] of tiers) {
        const roof: Vector = [top * Math.SQRT2, bottom * Math.SQRT2, height];
        cylinder(mosque, color, roof, [2.5, y, -3], 4).rotation.y = Math.PI / 4;
    }
    box(mosque, colors.cream, [11, 2, 11], [2.5, 8.6, -3]);
    cylinder(mosque, colors.beam, [0.1, 0.3, 2], [2.5, 14.9, -3], 6);
}

// Bagian depan (z positif) menghadap Jl. Indrakila.
function addBrideHome(map: THREE.Group): void {
    const home = site(map, brideHome, 24);
    box(home, colors.court, [16, 0.4, 16], [0, 0.2, 0.6]);
    box(home, colors.home, [14, 3.8, 9], [0, 2.1, -2.5]);
    hipRoof(
        home,
        colors.homeRoof,
        rectangle(14, 9).map(({ x, z }) => ({ x, z: z - 2.5 })),
        4,
        3.6,
        1,
    );

    box(home, colors.home, [5.6, 3.8, 3.4], [-2.6, 2.1, 3.2]);
    faces(home, colors.homeTrim, [
        [
            [-5.4, 4, 4.9],
            [0.2, 4, 4.9],
            [-2.6, 6.6, 4.9],
        ],
    ]);
    for (const side of [-1, 1]) {
        faces(home, colors.homeRoof, [
            [
                [-2.6, 6.9, 5.5],
                [-2.6 + side * 3.4, 3.8, 5.5],
                [-2.6 + side * 3.4, 3.8, -2],
                [-2.6, 6.9, -2],
            ],
        ]);
    }
    box(home, colors.wood, [1.5, 2.6, 0.3], [-1.4, 1.6, 4.9]);
    box(home, colors.line, [1.7, 1.5, 0.3], [-3.9, 2.3, 4.9]);

    box(home, colors.homeRoof, [6, 0.3, 5.6], [3.9, 3.9, 4.2]);
    for (const x of [1.3, 6.5]) box(home, colors.homeTrim, [0.35, 3.6, 0.35], [x, 2, 6.7]);

    box(home, colors.cream, [8.4, 1.4, 0.4], [-3.8, 0.9, 8.4]);
    box(home, colors.homeTrim, [5.4, 1.6, 0.2], [3.8, 1.1, 8.4]);
    for (const x of [0.7, 7]) box(home, colors.cream, [0.8, 2.2, 0.8], [x, 1.3, 8.4]);
    const welcome = new THREE.Group();
    welcome.position.set(3.8, 0, 9);
    home.add(welcome);
    for (const side of [-1, 1]) addJanur(welcome, side * 4, -side);
}

// Denah aula: persegi 37 m yang sudut depannya terpotong untuk serambi.
const hallRing: Offset[] = [
    { x: -6.5, z: 19.7 },
    { x: -26.2, z: 0 },
    { x: 0, z: -26.2 },
    { x: 26.2, z: 0 },
    { x: 6.5, z: 19.7 },
];

function addWalls(parent: THREE.Object3D, y: number, windows: number): void {
    for (let index = 1; index < hallRing.length; index++) {
        const from = hallRing[index - 1];
        const to = hallRing[index];
        const length = Math.hypot(to.x - from.x, to.z - from.z);
        const wall = new THREE.Group();
        wall.position.set((from.x + to.x) / 2, y, (from.z + to.z) / 2);
        wall.rotation.y = -Math.atan2(to.z - from.z, to.x - from.x);
        parent.add(wall);
        box(wall, colors.cream, [length, 5, 0.6], [0, 2.5, 0]);
        box(wall, colors.beam, [length, 0.5, 1], [0, 5, 0]);
        for (let i = 0; i < windows; i++) {
            const x = ((i + 0.5) / windows - 0.5) * length;
            box(wall, colors.pane, [2.4, 2.2, 0.9], [x, 2.7, 0]);
            box(wall, colors.beam, [0.6, 5, 1], [x - length / windows / 2, 2.5, 0]);
        }
    }
}

function addHallFloor(hall: THREE.Group): void {
    slab(hall, colors.floor, hallRing, 0, 0.6);
    addWalls(hall, 0.6, 5);
    for (const side of [-1, 1]) box(hall, colors.cream, [3, 5, 0.6], [side * 5, 3.1, 19.7]);
    box(hall, colors.carpet, [4, 0.1, 30], [0, 0.66, 6]);

    box(hall, colors.wood, [17, 1.1, 6], [0, 1.1, -11.5]);
    box(hall, colors.leafDeep, [14, 6, 0.5], [0, 4.6, -14]);
    for (const x of [-7, -4.5, 4.5, 7]) ball(hall, colors.blossom, 1.1, [x, 2.4, -12.8], 1);
    for (let x = -7; x <= 7; x += 2) ball(hall, colors.blossom, 0.8, [x, 7.7 - Math.abs(x) * 0.12, -13.8], 1);
    box(hall, colors.janur, [4.4, 1.1, 1.6], [0, 2.2, -11.6]);
    box(hall, colors.janur, [4.4, 2.2, 0.4], [0, 3.3, -12.4]);
    for (const side of [-1, 1]) {
        for (const [x, z] of [
            [7.5, 11],
            [7.5, 3.5],
            [14.5, 5],
            [14.5, -2.5],
            [20.5, 0],
        ]) {
            addTable(hall, side * x, z);
        }
    }
}

function addTable(parent: THREE.Object3D, x: number, z: number): void {
    cylinder(parent, colors.line, [1.4, 1.6, 1.2], [x, 1.2, z], 12);
    ball(parent, colors.blossom, 0.45, [x, 2.1, z], 1);
    for (let index = 0; index < 5; index++) {
        const angle = (index / 5) * Math.PI * 2;
        box(parent, colors.beam, [0.7, 0.9, 0.7], [x + Math.cos(angle) * 2.3, 1.1, z + Math.sin(angle) * 2.3]);
    }
}

function addPorch(hall: THREE.Group): void {
    box(hall, colors.court, [16, 0.5, 11], [0, 0.25, 25]);
    for (const x of [-6.5, -2.4, 2.4, 6.5]) {
        for (const z of [22.5, 29.3]) box(hall, colors.beam, [0.8, 5, 0.8], [x, 3, z]);
    }
    box(hall, colors.cream, [15.5, 0.9, 10], [0, 5.9, 25.4]);
}

function addHallTop(hall: THREE.Group): void {
    addWalls(hall, 5.9, 6);
    box(hall, colors.cream, [13, 5, 0.6], [0, 8.4, 19.7]);
    const eaves = hallRing.map(({ x, z }): Vector => [x * 1.06, 10.9, z * 1.06]);
    const apex: Vector = [0, 18, -1.5];
    faces(
        hall,
        colors.hallRoof,
        eaves.map((corner, index) => [corner, apex, eaves[(index + 1) % eaves.length]]),
    );

    box(hall, colors.cream, [13, 3.6, 8], [0, 8.1, 25]);
    box(hall, colors.beam, [13.6, 0.5, 8.6], [0, 9.9, 25]);
    for (const x of [-4.2, 0, 4.2]) box(hall, colors.pane, [2, 2, 0.4], [x, 8.1, 29]);
    cylinder(hall, colors.cream, [3.7, 3.7, 1.4], [0, 10.8, 25], 20);
    halfBall(hall, colors.dome, 3.9, [0, 11.5, 25]);
    cylinder(hall, colors.janur, [0.08, 0.25, 2], [0, 16, 25], 6);
    for (const x of [-5.8, 5.8]) {
        for (const z of [21.7, 28.3]) {
            cylinder(hall, colors.cream, [0.7, 0.7, 3.4], [x, 11.6, z], 8);
            cylinder(hall, colors.dome, [0, 0.95, 2.8], [x, 14.6, z], 8);
        }
    }
}

export function createMap(): { map: THREE.Group; hallTop: THREE.Group } {
    const map = new THREE.Group();
    addLand(map);
    addBuildings(map);
    addHospitalDetails(map);
    addDishub(map);
    addMosque(map);
    addBrideHome(map);

    const center = { x: 0, z: 0 };
    const hall = site(map, center, venueHeading);
    addHallFloor(hall);
    addPorch(hall);
    const entrance = site(map, gate, 318);
    for (const side of [-1, 1]) {
        box(entrance, colors.cream, [1.3, 4, 1.3], [side * 5.5, 2, 0]);
        addJanur(entrance, side * 7, -side);
    }

    const top = new THREE.Group();
    addHallTop(site(top, center, venueHeading));
    return { map: bake(map), hallTop: bake(top) };
}
