const DISHES_URL = "assets/data.json"; // Adjust path if needed

async function loadDishes(url) {
    try {
        const resp = await fetch(url);
        console.log("Loading dishes...");
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        console.log("Dishes loaded successfully.");
        return await resp.json();
    } catch (err) {
        console.error("Failed to load dishes JSON:", err);
        alert("Could not load dish data. Check the console and file path.");
        return null;
    }
}

let dishes = [];

function renderDishes(dishList) {
    const container = document.getElementById("dishContainer");
    container.innerHTML = "";

    dishList.forEach(dish => {
        const col = document.createElement("div");
        col.className = "col-sm-6 col-md-4 col-lg-3 mb-4";
        col.innerHTML = `
            <div class="card h-100 p-2 shadow-sm">
                <img src="${dish.image}" alt="${dish.dishName}" class="card-img-top" style="height:150px; width:100%; object-fit:cover;">
                <div class="card-body">
                    <h5 class="card-title">${dish.dishName}</h5>
                    <p class="card-text"><strong>Restaurant:</strong> ${dish.restaurant}</p>
                    <p><strong>Description:</strong> ${dish.description}</p>
                    <p><strong>Price:</strong> $${dish.price}</p>
                </div>
            </div>
        `;
        container.appendChild(col);
    });
}

document.addEventListener("DOMContentLoaded", async () => {
    const data = await loadDishes(DISHES_URL);
    if (!data) return;
    dishes = data.dishes ?? [];
    renderDishes(dishes);
});
