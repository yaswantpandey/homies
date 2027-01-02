type LngLat = [number, number];
type PolygonWithHoles = LngLat[][];
declare const serviceZones: Array<[string, PolygonWithHoles[]]>;
export default serviceZones;
