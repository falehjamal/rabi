export interface GeoPoint {
    latitude: number;
    longitude: number;
}

// Meter pada bidang peta: x ke timur, z ke selatan.
export interface Offset {
    x: number;
    z: number;
}

const metersPerDegree = 111_320;
const directions = ['utara', 'timur laut', 'timur', 'tenggara', 'selatan', 'barat daya', 'barat', 'barat laut'];

export function offsetBetween(from: GeoPoint, to: GeoPoint): Offset {
    return {
        x: (to.longitude - from.longitude) * metersPerDegree * Math.cos((from.latitude * Math.PI) / 180),
        z: (from.latitude - to.latitude) * metersPerDegree,
    };
}

export function headingOf({ x, z }: Offset): number {
    return ((Math.atan2(x, -z) * 180) / Math.PI + 360) % 360;
}

export function directionName(heading: number): string {
    return directions[Math.round(heading / 45) % 8];
}

export function distanceLabel(meters: number): string {
    if (meters < 1000) return `${Math.round(meters)} m`;
    return `${(meters / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} km`;
}
