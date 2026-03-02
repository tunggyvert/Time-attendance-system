// Office location – update these to your real office coordinates
//98 Sathorn Square North Sathorn Rd., Silom, Bangrak,Bangkok 10500 I use this location for testing
export const OFFICE_LAT = 13.7223513;
export const OFFICE_LNG = 100.5270089;
export const MAX_DISTANCE_METERS = 200;

/**
 * Calculate the distance (metres) between two GPS coordinates
 * using the Haversine formula.
 */
export function haversineDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
): number {
    const R = 6371000; // Earth radius in metres
    const toRad = (deg: number) => (deg * Math.PI) / 180;

    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

export function isWithinRange(lat: number, lng: number): boolean {
    return haversineDistance(lat, lng, OFFICE_LAT, OFFICE_LNG) <= MAX_DISTANCE_METERS;
}
