import { getVehicles, getMaintenance, getTodos } from "./storage.js";
import { loadHeaderFooter } from "./utils.js";

loadHeaderFooter();

const vehicles = getVehicles();
const todos = getTodos();

const vehicleList = document.querySelector("#vehicle-list");
if (vehicles.length === 0) {
  vehicleList.textContent = "No vehicles added yet.";
}

vehicles.forEach(function (vehicle) {
  const vehicleCard = document.createElement("div");
  vehicleCard.classList.add("vehicle-card");

  vehicleCard.innerHTML = `
  <div class="vehicle-image"></div>
  <h3></h3>
  <p></p>
  <p></p>
`;

  const imageContainer = vehicleCard.querySelector(".vehicle-image");

  if (vehicle.photo) {
    const image = document.createElement("img");
    image.src = vehicle.photo;
    image.alt = `${vehicle.make} ${vehicle.model}`;
    imageContainer.appendChild(image);
  } else {
    imageContainer.innerHTML = `
  <svg width="90" height="60" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" stroke-width="1.5"
    stroke-linecap="round" stroke-linejoin="round"
    role="img" aria-label="Default vehicle illustration">
    <path d="M5 17H3V11L6 5H18L21 11V17H19" />
    <path d="M7 17H17M3 11H21" />
    <circle cx="6" cy="17" r="2" />
    <circle cx="18" cy="17" r="2" />
  </svg>
`;
  }

  vehicleCard.querySelector("h3").textContent =
    `${vehicle.year} ${vehicle.make} ${vehicle.model}`;

  const nickname = vehicleCard.querySelectorAll("p")[0];

  if (vehicle.nickname) {
    nickname.textContent = `Nickname: ${vehicle.nickname}`;
  } else {
    nickname.hidden = true;
  }

  vehicleCard.querySelectorAll("p")[1].textContent =
    `Mileage: ${vehicle.mileage.toLocaleString()} miles`;

  // count planned maintenance tasks for each vehicle
  const taskCount = todos.filter(function (todo) {
    return todo.vehicleId === vehicle.id;
  }).length;

  const taskStatus = document.createElement("p");
  taskStatus.classList.add("planned-status");

  if (taskCount > 0) {
    taskStatus.textContent = `🟠 ${taskCount} planned maintenance ${taskCount === 1 ? "task" : "tasks"}`;
  } else {
    taskStatus.textContent = "🟢 No planned maintenance tasks";
  }

  vehicleCard.appendChild(taskStatus);

  const detailsLink = document.createElement("a");

  detailsLink.textContent = "View Details";
  detailsLink.classList.add("details-button");
  detailsLink.href = `/vehicle-details/?id=${vehicle.id}`;

  vehicleCard.appendChild(detailsLink);

  vehicleList.appendChild(vehicleCard);
});

async function showUpcomingMaintenance() {
  const response = await fetch(
    new URL("../data/services.json", import.meta.url),
  );

  const services = await response.json();
  const maintenance = getMaintenance();
  const upcomingList = document.querySelector("#upcoming-maintenance");

  vehicles.forEach(function (vehicle) {
    services.forEach(function (service) {
      if (service.intervalMiles === null) {
        return;
      }

      const records = maintenance.filter(function (record) {
        return (
          record.vehicleId === vehicle.id && record.service === service.name
        );
      });

      if (records.length > 0) {
        records.sort(function (a, b) {
          return b.mileage - a.mileage;
        });

        const lastService = records[0];
        const nextMileage = lastService.mileage + service.intervalMiles;

        const item = document.createElement("div");
        item.classList.add("maintenance-item");

        item.innerHTML = `
          <div>
            <h3></h3>
            <p></p>
          </div>
          <span class="maintenance-mileage"></span>
        `;

        item.querySelector("h3").textContent =
          `${vehicle.year} ${vehicle.make} ${vehicle.model}`;

        item.querySelector("p").textContent = service.name;

        item.querySelector(".maintenance-mileage").textContent =
          `Due at ${nextMileage.toLocaleString()} miles`;

        upcomingList.appendChild(item);
      }
    });
  });

  if (upcomingList.children.length === 0) {
    upcomingList.textContent = "No upcoming maintenance estimates yet.";
  }
}

showUpcomingMaintenance();
