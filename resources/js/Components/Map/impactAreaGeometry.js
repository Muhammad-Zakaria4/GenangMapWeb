const EARTH_RADIUS_METERS = 6371000;

const IMPACT_AREA_RADII = {
    ringan: [48, 70],
    sedang: [74, 103],
    berat: [108, 148],
};

function hashId(value) {
    return Array.from(String(value)).reduce(
        (hash, character) => (hash * 31 + character.charCodeAt(0)) >>> 0,
        7
    );
}

export function createImpactAreaGeometry(item) {
    const lat = Number(item?.lat);
    const lng = Number(item?.lng);
    const id = item?.id;
    if (id == null || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;

    const [minimumRadius, maximumRadius] =
        IMPACT_AREA_RADII[String(item.tingkat ?? '').toLowerCase()] ?? IMPACT_AREA_RADII.ringan;
    const seed = hashId(id);
    const radius = minimumRadius + (seed % 1000) / 1000 * (maximumRadius - minimumRadius);
    const latitudeRadians = (lat * Math.PI) / 180;
    const latitudeScale = (Math.PI / 180) * EARTH_RADIUS_METERS;
    const longitudeScale = latitudeScale * Math.cos(latitudeRadians);
    const vertexCount = 7 + (seed % 2);
    const rotation = ((seed % 360) * Math.PI) / 180;
    const ring = [];

    for (let index = 0; index < vertexCount; index += 1) {
        const angle = rotation + (index / vertexCount) * Math.PI * 2;
        const variation = 0.78 + (((seed >>> (index % 16)) + index * 37) % 35) / 100;
        const distance = radius * variation;
        const east = Math.cos(angle) * distance;
        const north = Math.sin(angle) * distance;

        ring.push([
            lng + east / longitudeScale,
            lat + north / latitudeScale,
        ]);
    }

    ring.push([...ring[0]]);
    return { type: 'Polygon', coordinates: [ring] };
}
