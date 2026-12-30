"use strict";

const map = L.map("map", { minZoom: 5, maxZoom: 19, scrollWheelZoom: false, zoomControl: true })
  .setView([25.452, 81.834], 14);
map.attributionControl.setPrefix(false);
const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19, noWrap: true,
  attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> · PIN © <a href="https://bharatlas.com/view/datagov_pincodes" target="_blank" rel="noopener">India Post</a>',
});
const failure = document.getElementById("failure");
tiles.on("tileerror", () => { failure.hidden = false; });
tiles.on("tileload", () => { failure.hidden = true; });
tiles.addTo(map);
const report = document.getElementById("report");
const area = document.getElementById("area");
const outlines = new Map();
for (const [code, polygons] of [...serviceZones].sort(([a], [b]) => a.localeCompare(b))) {
  const layer = L.geoJSON({ type: "MultiPolygon", coordinates: polygons }, {
    interactive: false, style: { color: "#0f766e", weight: 1.5, opacity: 0.55, fillOpacity: 0.055 },
  }).addTo(map);
  outlines.set(code, layer);
  area.append(new Option(code, code));
}

let marker;
let selected = null;
let accuracyCircle;
function publish(value) {
  selected = value;
  if (parent !== window) parent.postMessage({ type: "homies-pin", value }, location.origin);
}
function placePin(lat, lng, accuracy) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat)>90 || Math.abs(lng)>180) return;
  const latitude = Number(lat.toFixed(6)), longitude = Number(lng.toFixed(6));
  const pincode = postalCode(latitude, longitude);
  if (accuracyCircle) accuracyCircle.remove();
  if (accuracy > 0) {
    accuracyCircle = L.circle([latitude, longitude], { radius: accuracy, interactive: false, weight: 1 }).addTo(map);
  }
  if (!marker) {
    marker = L.marker([latitude, longitude], {
      draggable: true, title: "Service location",
      icon: L.divIcon({ className: "", html: '<div class="pin"></div>', iconSize: [29, 34], iconAnchor: [14, 34] }),
    }).addTo(map);
    marker.on("dragstart", () => publish(null));
    marker.on("dragend", () => { const pos = marker.getLatLng(); placePin(pos.lat, pos.lng); });
  }
  marker.setLatLng([latitude, longitude]);
  area.value = pincode || "";
  report.dataset.state = pincode ? "ok" : "error";
  report.firstElementChild.textContent = pincode ? "In service area · " + pincode : "Outside our Prayagraj service area";
  report.lastElementChild.textContent = accuracy > 0
    ? "Accuracy ±" + Math.ceil(accuracy) + " m. Adjust the pin if needed."
    : pincode ? "Drag the pin to the correct entrance." : "Choose a point in a shaded area.";
  publish(pincode ? { latitude, longitude, pincode } : null);
}

window.setPin = (lat, lng, accuracy) => {
  placePin(lat, lng, accuracy);
  map.setView([lat, lng], accuracy > 500 ? 13 : 17, { animate: false });
};
window.getPin = () => selected;
function focusArea(code) {
  const layer = outlines.get(code);
  area.value = layer ? code : "";
  if (layer) map.fitBounds(layer.getBounds(), { padding: [10, 10], animate: false });
  else map.setView([25.452, 81.834], 14);
  if (marker) { marker.remove(); marker = null; }
  if (accuracyCircle) accuracyCircle.remove();
  report.dataset.state = "";
  report.firstElementChild.textContent = "Tap your exact service location";
  report.lastElementChild.textContent = "Zoom in for a more accurate pin.";
  publish(null);
}
area.onchange = () => focusArea(area.value);
map.on("click", e => placePin(e.latlng.lat, e.latlng.lng));
map.on("keydown", e => {
  if (e.originalEvent.key === "Enter" && e.originalEvent.target === map.getContainer()) {
    const center = map.getCenter();
    placePin(center.lat, center.lng);
  }
});
new ResizeObserver(() => map.invalidateSize()).observe(map.getContainer());
