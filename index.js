const DATA_URL = "assets/restaurants.json";

async function loadJSON(url) {
  try {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    return await resp.json();
  } catch (err) {
    console.error("Failed to load JSON:", err);
    alert("Could not load restaurant data. Check console.");
    return null;
  }
}

let sourceRestaurants = [];
let viewRestaurants = [];

// --- Leaflet globals ---
let lmap = null;
let lmarkers = []; // marker refs aligned with viewRestaurants order

function clearMarkers() {
  lmarkers.forEach(m => lmap.removeLayer(m));
  lmarkers = [];
}

function renderRestaurants(restaurants) {
  const container = document.getElementById("restaurantContainer");
  container.innerHTML = "";

  // Map card
  const mapCol = document.createElement("div");
  mapCol.className = "col-12 mb-4";
  mapCol.innerHTML = `
    <div class="card h-100 shadow-sm">
      <div class="card-body">
        <h5 class="card-title">Restaurants Map - Platteville</h5>
        <div id="map" style="width:100%; height:300px;"></div>
      </div>
    </div>
  `;
  container.appendChild(mapCol);

  // Restaurant cards
  restaurants.forEach((r, idx) => {
    const col = document.createElement("div");
    col.className = "col-sm-12 col-md-6 col-lg-4 mb-4";
    col.innerHTML = `
      <div class="card h-100 shadow-sm">
        <img src="${r.image}" alt="${r.name}" class="card-img-top" style="max-height:200px; object-fit:contain;">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${r.name}</h5>
          <p class="card-text">${r.description}</p>
          <p><strong>Cuisine:</strong> ${r.cuisine} | <strong>Price:</strong> ${r.price}</p>
          <button class="btn btn-outline-primary mt-auto" data-view-on-map="${idx}">View on map</button>
        </div>
      </div>
    `;
    container.appendChild(col);
  });

  // Ensure map div is in DOM before init
  setTimeout(() => initMap(restaurants), 50);

  // Hook buttons
  container.querySelectorAll("[data-view-on-map]").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-view-on-map"));
      focusMarker(idx);
    });
  });
}

function ensureLatLng(r) {
  // Simple fallbacks if JSON lacks coords
  if (!r.lat || !r.lng) {
    if (r.name?.includes("Steve's")) { r.lat = 42.735; r.lng = -90.481; }
    else if (r.name?.includes("Las Palmas")) { r.lat = 42.733; r.lng = -90.477; }
    else if (r.name?.includes("Badger Bros")) { r.lat = 42.737; r.lng = -90.479; }
    else { r.lat = 42.734; r.lng = -90.478; }
  }
  return r;
}

function initMap(restaurants) {
  // Create map once
  if (!lmap) {
    lmap = L.map("map").setView([42.734, -90.478], 14);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(lmap);
  }

  clearMarkers();

  const bounds = L.latLngBounds();

  restaurants.forEach((raw, idx) => {
    const r = ensureLatLng({ ...raw });
    const pos = [Number(r.lat), Number(r.lng)];

    const marker = L.marker(pos).addTo(lmap);
    marker.bindPopup(
      `<div style="max-width:240px">
         <strong>${r.name}</strong><br/>
         <div style="font-size:0.9rem; margin-top:4px;">${r.description}</div>
         <div style="font-size:0.85rem; margin-top:6px;">
           <b>Cuisine:</b> ${r.cuisine} &nbsp;|&nbsp; <b>Price:</b> ${r.price}
         </div>
       </div>`
    );

    lmarkers[idx] = marker;
    bounds.extend(pos);
  });

  if (lmarkers.length === 1) {
    lmap.setView(lmarkers[0].getLatLng(), 15);
  } else if (lmarkers.length > 1) {
    lmap.fitBounds(bounds.pad(0.1)); // little padding
  } else {
    lmap.setView([42.734, -90.478], 13);
  }
}

function focusMarker(index) {
  const marker = lmarkers[index];
  if (!marker) return;
  lmap.flyTo(marker.getLatLng(), 16, { duration: 0.6 });
  marker.openPopup();
}

document.addEventListener("DOMContentLoaded", async () => {
  const data = await loadJSON(DATA_URL);
  if (!data) return;
  sourceRestaurants = data.restaurants ?? [];
  viewRestaurants = [...sourceRestaurants];
  renderRestaurants(viewRestaurants);
});
