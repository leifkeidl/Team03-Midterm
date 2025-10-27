const DATA_URL = "assets/restaurants.json"; // Or your GitHub raw URL

async function loadJSON(url) {
    try {
        const resp = await fetch(url);
        console.log("Loading restaurants...");
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        console.log("Loaded successfully.");
        return await resp.json();
    } catch (err) {
        console.error("Failed to load JSON:", err);
        alert("Could not load restaurant data. Check the console and file path.");
        return null;
    }
}

let sourceRestaurants = [];
let viewRestaurants = [];

function renderRestaurants(restaurants) {
    const container = document.getElementById("restaurantContainer");
    container.innerHTML = "";

    for (const r of restaurants) {
        const col = document.createElement("div");
        // Responsive column: 2 per row on small, 3 on medium, 4 on large screens
        col.className = "col-sm-6 col-md-4 col-lg-3 mb-4";
        col.innerHTML = `
            <div class="card h-100 p-2 shadow-sm">
                <img src="${r.image}" alt="${r.name}" class="card-img-top" style="height:150px; width: 100%; max-width: 100%; object-fit:cover;">
                <div class="card-body">
                    <h5 class="card-title">${r.name}</h5>
                    <p class="card-text">Cuisine: ${r.cuisine}</p>
                    <p><strong>Price:</strong> ${r.price}</p>
                </div>
            </div>
        `;
        container.appendChild(col);
    }
}


// Load automatically on page ready
document.addEventListener("DOMContentLoaded", async () => {
    const data = await loadJSON(DATA_URL);
    if (!data) return;
    sourceRestaurants = data.restaurants ?? [];
    viewRestaurants = [...sourceRestaurants];
    renderRestaurants(viewRestaurants);
});

function sortAZ() {
  viewRestaurants.sort((a, b) => a.name.localeCompare(b.name));
  renderRestaurants(viewRestaurants);
}

function sortZA() {
  viewRestaurants.sort((a, b) => b.name.localeCompare(a.name));
  renderRestaurants(viewRestaurants);
}

function priceToNumber(priceString) {
    return priceString.length; // "$"= 1, "$$"= 2, "$$$"= 3
}

function sortByPriceAsc() {
    viewRestaurants = [...viewRestaurants].sort((a, b) => priceToNumber(a.price) - priceToNumber(b.price));
    renderRestaurants(viewRestaurants);
}

function sortByPriceDesc() {
    viewRestaurants = [...viewRestaurants].sort((a, b) => priceToNumber(b.price) - priceToNumber(a.price));
    renderRestaurants(viewRestaurants);
}

function filterCuisine(type) {
  viewRestaurants = sourceRestaurants.filter(r => r.cuisine.toLowerCase().includes(type));
  renderRestaurants(viewRestaurants);
}

function clearFilters() {
  viewRestaurants = [...sourceRestaurants];
  renderRestaurants(viewRestaurants);
}

document.getElementById("btnAZ").addEventListener("click", sortAZ);
document.getElementById("btnZA").addEventListener("click", sortZA);
document.getElementById("btnPriceLow").addEventListener("click", sortByPriceAsc);
document.getElementById("btnPriceHigh").addEventListener("click", sortByPriceDesc);

document.getElementById("btnMexican").addEventListener("click", () => filterCuisine("mexican"));
document.getElementById("btnItalian").addEventListener("click", () => filterCuisine("italian"));
document.getElementById("btnCafe").addEventListener("click", () => filterCuisine("cafe"));

document.getElementById("btnClearFilter").addEventListener("click", clearFilters);
