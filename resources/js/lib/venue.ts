import type { GeoPoint, Offset } from './geo';

interface Place extends Offset {
    name: string;
    height: number;
    major?: boolean;
}

export type LandmarkKind = 'monument' | 'square' | 'pendopo' | 'stadium' | 'hospital' | 'terminal' | 'market';

// far: tetap terlihat di peta seluruh kota, modelnya membesar saat dilihat dari jauh.
interface Landmark extends Place {
    kind: LandmarkKind;
    heading: number;
    size: number;
    far?: boolean;
}

// Titik tengah aula Gedung IPHI (Gedung Haji Pati) menurut OpenStreetMap. Selisihnya dengan Google Maps sekitar 5 m.
export const venuePoint: GeoPoint = { latitude: -6.761393, longitude: 111.015358 };

// Arah hadap serambi gedung, derajat searah jarum jam dari utara.
export const venueHeading = 342;

// Area gedung, dalam meter dari titik tengah aula.
export const venueRadius = 65;

// Sedekat ini petunjuk rute beralih ke letak gerbang, dalam meter.
export const nearbyRadius = 700;

// Semua posisi dalam meter dari venuePoint: x ke timur, z ke selatan.
export const gate: Offset = { x: -30, z: -55 };
export const brideHome: Offset = { x: -416, z: -123 };

// Batas peta: Tugu Bandeng di barat, RS Fastabiq di utara, Jalan Lingkar di timur dan selatan.
export const mapBounds = { west: -2800, east: 5480, north: -3880, south: 3740 };

export function insideMap({ x, z }: Offset): boolean {
    return x > mapBounds.west && x < mapBounds.east && z > mapBounds.north && z < mapBounds.south;
}

// Jarak dari gedung sampai tepi peta, ke arah posisi itu.
export function edgeDistance({ x, z }: Offset): number {
    const { west, east, north, south } = mapBounds;
    return Math.hypot(x, z) * Math.min(Math.max(west / x, east / x), Math.max(north / z, south / z));
}

export const places: Place[] = [
    { name: 'Gedung IPHI', x: 0, z: 0, height: 27, major: true },
    { name: 'Rumah Mempelai Wanita', ...brideHome, height: 13, major: true },
    { name: 'RS KSH', x: -88, z: -122, height: 26, major: true },
    { name: 'Dishub', x: 123, z: -152, height: 17, major: true },
    { name: 'Gerbang', ...gate, height: 9 },
    { name: 'Masjid Al Abror', x: -33, z: -7, height: 16 },
    { name: 'UGD KSH', x: -96, z: -82, height: 14 },
    { name: 'Halte KSH', x: -29, z: -93, height: 6 },
    { name: 'Gudang Farmasi', x: 24, z: -38, height: 11 },
    { name: 'Uji KIR Dishub', x: 88, z: -97, height: 10 },
    { name: 'BKSDA', x: 96, z: -133, height: 11 },
    { name: 'Jl. P. Sudirman', x: -118, z: 9, height: 2 },
    { name: 'Jl. Indrakila', x: -234, z: -39, height: 2 },
    { name: 'Kantor Pertanahan', x: -226, z: -63, height: 12 },
    { name: 'Bappeda', x: -156, z: 83, height: 12 },
    { name: 'Mal Pelayanan Publik', x: -445, z: 345, height: 12 },
    { name: 'Pengadilan Negeri', x: 220, z: -199, height: 12 },
];

export const landmarks: Landmark[] = [
    { name: 'Tugu Bandeng', kind: 'monument', x: -2495, z: 1955, heading: 135, size: 34, height: 30, far: true },
    { name: 'RS Fastabiq', kind: 'hospital', x: 4016, z: -3629, heading: 285, size: 74, height: 33, far: true },
    { name: 'Alun-Alun Pati', kind: 'square', x: 2727, z: -882, heading: 191, size: 112, height: 14, far: true },
    { name: 'Stadion Joyokusumo', kind: 'stadium', x: 1161, z: -2484, heading: 180, size: 200, height: 36, far: true },
    { name: 'RSUD Soewondo', kind: 'hospital', x: 3218, z: -2660, heading: 28, size: 74, height: 33, far: true },
    {
        name: 'Terminal Kembang Joyo',
        kind: 'terminal',
        x: 3563,
        z: -450,
        heading: 167,
        size: 106,
        height: 14,
        far: true,
    },
    { name: 'Plaza Pragolo', kind: 'market', x: -634, z: 497, heading: 319, size: 88, height: 18 },
    { name: 'Pendopo Kabupaten', kind: 'pendopo', x: 2771, z: -1106, heading: 180, size: 60, height: 20 },
    { name: 'RS Mitra Bangsa', kind: 'hospital', x: 1566, z: -2150, heading: 180, size: 74, height: 33 },
    { name: 'Pasar Puri Baru', kind: 'market', x: 1495, z: -1637, heading: 5, size: 88, height: 18 },
];
