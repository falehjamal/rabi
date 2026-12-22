import type { GeoPoint, Offset } from './geo';

interface Place extends Offset {
    name: string;
    height: number;
    major?: boolean;
}

// Titik tengah aula Gedung IPHI (Gedung Haji Pati) menurut OpenStreetMap. Selisihnya dengan Google Maps sekitar 5 m.
export const venuePoint: GeoPoint = { latitude: -6.761393, longitude: 111.015358 };

// Arah hadap serambi gedung, derajat searah jarum jam dari utara.
export const venueHeading = 342;

// Jarak dalam meter dari titik tengah aula: area gedung dan tepi peta.
export const venueRadius = 65;
export const mapRadius = 350;

// Semua posisi dalam meter dari venuePoint: x ke timur, z ke selatan.
export const gate: Offset = { x: -30, z: -55 };

export const places: Place[] = [
    { name: 'Gedung IPHI', x: 0, z: 0, height: 27, major: true },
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
    { name: 'Kantor Pertanahan', x: -226, z: -63, height: 12 },
    { name: 'Bappeda', x: -156, z: 83, height: 12 },
    { name: 'Pengadilan Negeri', x: 220, z: -199, height: 12 },
];
