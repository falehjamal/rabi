import * as THREE from 'three';
import type { Offset } from './geo';
import { createRoads } from './map-roads';
import type { LandmarkKind } from './venue';
import {
    add,
    addFlag,
    addTree,
    areaKinds,
    bake,
    ball,
    box,
    colors,
    cylinder,
    flat,
    hipRoof,
    houseRoofs,
    paint,
    rectangle,
    slab,
} from './venue-models';

// Diolah dari OpenStreetMap (ODbL) sampai batas mapBounds. Hanya bangunan yang terdata di sana, tanpa rumah perkiraan.
export type City = typeof import('./city.json');

const tileSize = 500;
const houseDistance = 3000;

// Titik disimpan sebagai selisih dari titik sebelumnya, dalam setengah meter.
function readLine(text: string): Offset[] {
    let x = 0;
    let z = 0;
    return text.split(' ').map((pair) => {
        const [east, south] = pair.split(',').map(Number);
        x += east / 2;
        z += south / 2;
        return { x, z };
    });
}

function addHouses(city: THREE.Group, text: string): void {
    const tiles = new Map<string, { center: THREE.Vector3; houses: number[][] }>();
    let x = 0;
    let z = 0;
    for (const house of text.split(' ')) {
        const [east, south, width, depth, angle] = house.split(',').map(Number);
        x += east / 2;
        z += south / 2;
        const column = Math.floor(x / tileSize);
        const row = Math.floor(z / tileSize);
        const key = `${column},${row}`;
        let tile = tiles.get(key);
        if (!tile) {
            tile = { center: new THREE.Vector3(column + 0.5, 0, row + 0.5).multiplyScalar(tileSize), houses: [] };
            tiles.set(key, tile);
        }
        tile.houses.push([x - tile.center.x, z - tile.center.z, width / 2, depth / 2, angle]);
    }

    const wall = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const roofShape = new THREE.Group();
    hipRoof(roofShape, colors.line, rectangle(2, 1), 0, 1, 0.08);
    const roof = (roofShape.children[0] as THREE.Mesh).geometry.scale(0.5, 1, 1);
    const place = new THREE.Object3D();
    const tint = new THREE.Color();
    for (const { center, houses } of tiles.values()) {
        const walls = new THREE.InstancedMesh(wall, paint(colors.wall), houses.length);
        const roofs = new THREE.InstancedMesh(roof, paint('#ffffff'), houses.length);
        houses.forEach(([east, south, width, depth, angle], index) => {
            const height = 3.6 + (index % 3) * 0.6;
            place.rotation.y = (-angle * Math.PI) / 180;
            place.position.set(east, 0, south);
            place.scale.set(width, height, depth);
            place.updateMatrix();
            walls.setMatrixAt(index, place.matrix);
            place.position.y = height;
            place.scale.y = 2.2;
            place.updateMatrix();
            roofs.setMatrixAt(index, place.matrix);
            roofs.setColorAt(index, tint.set(houseRoofs[index % houseRoofs.length]));
        });
        const tile = new THREE.LOD();
        tile.position.copy(center);
        tile.addLevel(new THREE.Group().add(walls, roofs), 0);
        tile.addLevel(new THREE.Group(), houseDistance);
        city.add(tile);
    }
}

export function createCity({ roads, areas, houses, blocks }: City): THREE.Group {
    const land = new THREE.Group();
    for (const { kind, rings } of areas) {
        const [color, y] = areaKinds[kind];
        for (const ring of rings.split(';')) flat(land, color, readLine(ring), y);
    }
    for (const block of blocks.split(';')) {
        const ring = readLine(block);
        slab(land, colors.office, ring, 0, 7);
        slab(land, colors.officeRoof, ring, 7, 0.8);
    }
    const city = bake(land);

    const looks: Record<string, [string, number]> = {
        main: [colors.road, 0.2],
        lane: [colors.lane, 0.17],
        water: areaKinds.water,
    };
    for (const [kind, [color, y]] of Object.entries(looks)) {
        const lines = roads
            .filter((group) => group.kind === kind)
            .flatMap(({ width, lines }) => lines.split(';').map((line) => ({ line: readLine(line), width })));
        city.add(createRoads(lines, color, y));
    }
    addHouses(city, houses);
    return city;
}

function addMonument(model: THREE.Group): void {
    cylinder(model, colors.court, [15, 15, 0.8], [0, 0.4, 0], 32);
    cylinder(model, colors.grass, [11, 11, 0.6], [0, 1, 0], 32);
    cylinder(model, colors.cream, [4.5, 6, 3], [0, 2.4, 0], 8);
    cylinder(model, colors.cream, [1.5, 2.6, 14], [0, 10.5, 0], 8);
    cylinder(model, colors.janur, [3, 2, 1], [0, 18, 0], 8);
    ball(model, colors.fish, 3.6, [0, 22, 0], 3).scale.set(2.3, 1, 0.6);
    ball(model, colors.line, 3.3, [0.4, 21.3, 0], 3).scale.set(2, 0.8, 0.64);
    for (const lean of [-1, 1]) {
        const tail = add(model, new THREE.ConeGeometry(1.5, 6, 4), colors.fish, [-9.6, 22 + lean * 2, 0]);
        tail.rotation.z = lean * 0.8 - Math.PI / 2 + (lean > 0 ? Math.PI : 0);
        tail.scale.z = 0.4;
    }
    const fin = add(model, new THREE.ConeGeometry(1.8, 4, 4), colors.fish, [-0.5, 26, 0]);
    fin.rotation.z = 0.5;
    fin.scale.z = 0.3;
    for (const side of [-1, 1]) ball(model, colors.trousers, 0.5, [6, 22.8, side * 1.3], 1);
}

function addSquare(model: THREE.Group): void {
    box(model, colors.court, [74, 0.6, 112], [0, 0.3, 0]);
    box(model, colors.grass, [46, 0.4, 84], [0, 0.7, 0]);
    box(model, colors.court, [46, 0.3, 4], [0, 0.85, 0]);
    box(model, colors.court, [4, 0.3, 84], [0, 0.86, 0]);
    cylinder(model, colors.court, [9, 9, 0.6], [0, 0.9, 0], 24);
    addFlag(model, 0, 0);
    for (const x of [-30, 30]) for (let z = -48; z <= 48; z += 16) addTree(model, x, z, 1.7);
}

function addPendopo(model: THREE.Group): void {
    box(model, colors.court, [42, 0.8, 60], [0, 0.4, 0]);
    for (const x of [-15, -5, 5, 15]) {
        for (const z of [2, 12, 22]) cylinder(model, colors.wood, [0.5, 0.5, 5], [x, 3.3, z], 6);
    }
    const eaves = cylinder(model, colors.homeRoof, [11, 26, 3], [0, 7.2, 12], 4);
    eaves.rotation.y = Math.PI / 4;
    hipRoof(
        model,
        colors.mosqueCrown,
        rectangle(18, 14).map(({ x, z }) => ({ x, z: z + 12 })),
        8.6,
        8,
    );
    box(model, colors.line, [36, 5.5, 18], [0, 3.5, -16]);
    hipRoof(
        model,
        colors.homeRoof,
        rectangle(38, 20).map(({ x, z }) => ({ x, z: z - 16 })),
        6.2,
        6,
    );
}

function addStadium(model: THREE.Group): void {
    box(model, colors.court, [146, 0.6, 200], [0, 0.3, 0]);
    box(model, colors.mosqueRoof, [98, 0.3, 140], [0, 0.7, 0]);
    box(model, colors.leaf, [78, 0.4, 114], [0, 0.8, 0]);
    box(model, colors.line, [74, 0.1, 0.8], [0, 1.05, 0]);
    for (const x of [-37, 37]) box(model, colors.line, [0.8, 0.1, 108], [x, 1.05, 0]);
    for (const end of [-1, 1]) {
        box(model, colors.line, [74, 0.1, 0.8], [0, 1.05, end * 54]);
        box(model, colors.line, [36, 0.1, 0.8], [0, 1.05, end * 38]);
    }
    add(model, new THREE.RingGeometry(8.4, 9.2, 32).rotateX(-Math.PI / 2), colors.line, [0, 1.1, 0]);
    for (let step = 0; step < 4; step++) {
        const height = 3 + step * 2.4;
        for (const side of [-1, 1]) {
            box(
                model,
                step % 2 ? colors.cream : colors.dishub,
                [3.4, height, 112],
                [side * (53 + step * 3.4), height / 2, 0],
            );
            box(
                model,
                step % 2 ? colors.cream : colors.janur,
                [84, height, 3.4],
                [0, height / 2, side * (74 + step * 3.4)],
            );
        }
    }
    box(model, colors.flatRoof, [18, 1, 78], [-61, 17, 0]);
    for (const z of [-34, 0, 34]) box(model, colors.beam, [1, 16, 1], [-67, 8, z]);
    for (const x of [-62, 62]) {
        for (const z of [-86, 86]) {
            cylinder(model, colors.beam, [0.7, 1.1, 30], [x, 15, z], 6);
            box(model, colors.line, [7, 4, 1.6], [x, 31, z]);
        }
    }
}

function addHospital(model: THREE.Group): void {
    box(model, colors.paved, [74, 0.6, 62], [0, 0.3, 0]);
    const wings: [number, number, number, number, number][] = [
        [0, -14, 60, 18, 5],
        [-19, 8, 18, 28, 3],
        [19, 8, 18, 28, 3],
    ];
    for (const [x, z, width, depth, floors] of wings) {
        for (let level = 0; level < floors; level++) {
            box(model, colors.line, [width, 1.8, depth], [x, 1.5 + level * 3.6, z]);
            box(model, colors.glass, [width - 0.6, 1.8, depth - 0.6], [x, 3.3 + level * 3.6, z]);
        }
        box(model, colors.flatRoof, [width + 1, 1, depth + 1], [x, 1.1 + floors * 3.6, z]);
    }
    box(model, colors.line, [11, 11, 2], [0, 25, -14]);
    box(model, colors.red, [8.4, 2.6, 2.8], [0, 25, -14]);
    box(model, colors.red, [2.6, 8.4, 2.8], [0, 25, -14]);
    box(model, colors.red, [14, 0.8, 9], [0, 4.6, 0]);
}

function addTerminal(model: THREE.Group): void {
    box(model, colors.paved, [106, 0.6, 50], [0, 0.3, 0]);
    box(model, colors.cream, [78, 6, 9], [0, 3.6, -18]);
    hipRoof(
        model,
        colors.mosqueRoof,
        rectangle(82, 13).map(({ x, z }) => ({ x, z: z - 18 })),
        6.6,
        4.5,
    );
    box(model, colors.flatRoof, [82, 0.8, 12], [0, 6.6, -5]);
    for (let x = -38; x <= 38; x += 19) box(model, colors.beam, [0.9, 6, 0.9], [x, 3.4, -1]);
    const paints = [colors.dishub, colors.janur, colors.red, colors.homeTrim, colors.shirt];
    paints.forEach((color, index) => {
        const x = -36 + index * 18;
        box(model, color, [4, 3.6, 14], [x, 2.9, 11]);
        box(model, colors.pane, [4.2, 1.2, 12], [x, 3.7, 11]);
        box(model, colors.line, [3.8, 0.4, 13.4], [x, 4.9, 11]);
        for (const end of [-4, 4]) box(model, colors.trousers, [4.2, 1.2, 1.6], [x, 1.1, 11 + end]);
    });
}

function addMarket(model: THREE.Group): void {
    box(model, colors.paved, [88, 0.6, 74], [0, 0.3, 0]);
    const roofs = [colors.mosqueRoof, colors.dome, colors.mosqueRoof, colors.dome];
    roofs.forEach((color, index) => {
        const middle = -26 + index * 15;
        box(model, colors.cream, [70, 5, 9], [0, 3, middle]);
        for (let x = -30; x <= 30; x += 12) box(model, colors.pane, [7, 3, 0.4], [x, 2.4, middle + 4.6]);
        hipRoof(
            model,
            color,
            rectangle(74, 12).map(({ x, z }) => ({ x, z: z + middle })),
            5.5,
            4.5,
        );
    });
    for (const x of [-13, 13]) box(model, colors.cream, [2.6, 12, 2.6], [x, 6, 33]);
    box(model, colors.dishub, [32, 4.4, 2], [0, 12.4, 33]);
    box(model, colors.line, [22, 1.4, 2.6], [0, 12.4, 33]);
}

const builders: Record<LandmarkKind, (model: THREE.Group) => void> = {
    monument: addMonument,
    square: addSquare,
    pendopo: addPendopo,
    stadium: addStadium,
    hospital: addHospital,
    terminal: addTerminal,
    market: addMarket,
};

export function createLandmark(kind: LandmarkKind): THREE.Group {
    const model = new THREE.Group();
    builders[kind](model);
    return bake(model);
}
