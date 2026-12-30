// Shared by the browser map, the packaged Android map and the booking API.
function inRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[j], [c, d] = ring[i];
    if ((b > y) !== (d > y) && x < a + (c - a) * (y - b) / (d - b)) inside = !inside;
  }
  return inside;
}

function postalCode(latitude, longitude) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)
      || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  const zones = typeof module === "undefined" ? serviceZones : require("./zones.js");
  for (const [code, polygons] of zones) {
    for (const [outer, ...holes] of polygons) {
      if (inRing(longitude, latitude, outer) &&
          !holes.some(ring => inRing(longitude, latitude, ring))) return code;
    }
  }
  return null;
}

if (typeof module !== "undefined") module.exports = { postalCode };
