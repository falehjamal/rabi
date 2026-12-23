import * as THREE from 'three';
import type { Offset } from './geo';

export interface Road {
    line: Offset[];
    width: number;
}

// Tangen sudut satu piksel layar, diisi scene setiap ukuran kanvas berubah.
export const pixelSize = { value: 0 };

function thinnest(width: number): number {
    if (width >= 8) return 2.8;
    return width >= 6.5 ? 1.6 : 0.7;
}

function direction(from: Offset, to: Offset): Offset {
    const length = Math.hypot(to.x - from.x, to.z - from.z) || 1;
    return { x: (to.x - from.x) / length, z: (to.z - from.z) / length };
}

// Dipecah di tikungan tajam, supaya sudutnya bertemu lewat ujung bulat dan tidak meruncing.
function splitAtCorners(line: Offset[]): Offset[][] {
    const pieces = [[line[0]]];
    for (let index = 1; index < line.length; index++) {
        const point = line[index];
        pieces[pieces.length - 1].push(point);
        if (index === line.length - 1) break;
        const before = direction(line[index - 1], point);
        const after = direction(point, line[index + 1]);
        if (before.x * after.x + before.z * after.z < 0.7) pieces.push([point]);
    }
    return pieces;
}

// Jalan digambar sebagai pita yang tidak pernah lebih tipis dari beberapa piksel, supaya tetap terbaca dari jauh.
export function createRoads(roads: Road[], color: string, y: number): THREE.Mesh {
    const positions: number[] = [];
    const edges: number[] = [];
    const indices: number[] = [];
    // Sepasang titik di kiri dan kanan garis tengah. Lebarnya baru dihitung di shader, sesuai jarak kamera.
    const pair = ({ x, z }: Offset, across: Offset, along: Offset, width: number, joined: boolean) => {
        for (const side of [-1, 1]) {
            positions.push(x, y, z);
            edges.push(across.x * side + along.x, across.z * side + along.z, width, thinnest(width));
        }
        const at = positions.length / 3;
        if (joined) indices.push(at - 4, at - 3, at - 2, at - 2, at - 3, at - 1);
    };
    const scaled = ({ x, z }: Offset, by: number) => ({ x: x * by, z: z * by });
    const none = { x: 0, z: 0 };
    for (const { line, width } of roads) {
        for (const piece of splitAtCorners(line)) {
            piece.forEach((point, index) => {
                const next = piece[index + 1];
                const before = index > 0 ? direction(piece[index - 1], point) : direction(point, next);
                const after = next ? direction(point, next) : before;
                const bend = 1 + before.x * after.x + before.z * after.z;
                const across = { x: -(before.z + after.z) / bend, z: (before.x + after.x) / bend };
                if (index === 0) pair(point, scaled(across, 0.45), scaled(after, -0.9), width, false);
                pair(point, across, none, width, true);
                if (!next) pair(point, scaled(across, 0.45), scaled(before, 0.9), width, true);
            });
        }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('edge', new THREE.Float32BufferAttribute(edges, 4));
    geometry.setIndex(indices);

    const material = new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide });
    material.onBeforeCompile = (shader) => {
        shader.uniforms.pixelSize = pixelSize;
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nattribute vec4 edge;\nuniform float pixelSize;')
            .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);')
            .replace(
                '#include <begin_vertex>',
                `vec3 transformed = position;
                float away = -(modelViewMatrix * vec4(position, 1.0)).z;
                transformed.xz += edge.xy * 0.5 * max(edge.z, edge.w * pixelSize * away);`,
            );
    };
    return new THREE.Mesh(geometry, material);
}
