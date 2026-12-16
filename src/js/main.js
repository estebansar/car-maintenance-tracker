import { getVehicles, getMaintenance, getTodos } from "./storage.js";
import { loadHeaderFooter } from "./utils.js";

loadHeaderFooter();

const vehicles = getVehicles();
const todos = getTodos();

// display registered vehicles
function showVehicles(vehicleList) {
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
}

async function showUpcomingMaintenance(upcomingList) {
  const response = await fetch(
    new URL("../data/services.json", import.meta.url),
  );

  const services = await response.json();
  const maintenance = getMaintenance();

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

// calculate and display maintenance expenses
function showExpenses(expenseList) {
  const maintenance = getMaintenance();

  const total = maintenance.reduce(function (sum, record) {
    return sum + (Number(record.cost) || 0);
  }, 0);

  const currentYear = new Date().getFullYear();

  const yearlyTotal = maintenance
    .filter(function (record) {
      return record.date.startsWith(String(currentYear));
    })
    .reduce(function (sum, record) {
      return sum + (Number(record.cost) || 0);
    }, 0);

  expenseList.innerHTML = `
  <div class="expense-summary">
    <div class="expense-card">
      <p>Total Expenses</p>
      <h3>$${total.toFixed(2)}</h3>
    </div>
    <div class="expense-card">
      <p>Expenses This Year</p>
      <h3>$${yearlyTotal.toFixed(2)}</h3>
    </div>
  </div>
  <h3>Expenses by Vehicle</h3>
`;
  // calculate expenses for each vehicle
  vehicles.forEach(function (vehicle) {
    const vehicleTotal = maintenance
      .filter(function (record) {
        return record.vehicleId === vehicle.id;
      })
      .reduce(function (sum, record) {
        return sum + (Number(record.cost) || 0);
      }, 0);

    const item = document.createElement("div");
    item.classList.add("maintenance-item");

    item.innerHTML = `
    <h3></h3>
    <span class="maintenance-mileage"></span>
  `;

    item.querySelector("h3").textContent =
      `${vehicle.year} ${vehicle.make} ${vehicle.model}`;

    item.querySelector("span").textContent = `$${vehicleTotal.toFixed(2)}`;

    expenseList.appendChild(item);
  });
}

// display the selected dashboard view
function showDashboardView() {
  const view = document.querySelector("#dashboard-view");
  const route = window.location.hash;

  // highlight the selected navigation link
  const links = document.querySelectorAll(".dashboard-nav a");

  links.forEach(function (link) {
    const isActive = link.getAttribute("href") === (route || "#vehicles");
    link.classList.toggle("active", isActive);
  });

  if (route === "#upcoming") {
    view.innerHTML = `
      <h2>Upcoming Maintenance</h2>
      <p>Estimated service intervals based on your maintenance history.
      Check your owner's manual for manufacturer recommendations.</p>
      <div id="upcoming-maintenance"></div>
    `;

    showUpcomingMaintenance(view.querySelector("#upcoming-maintenance")).catch(
      function (error) {
        console.error(error);

        const list = view.querySelector("#upcoming-maintenance");

        if (list) {
          list.textContent = "Unable to load maintenance estimates.";
        }
      },
    );
  } else if (route === "#expenses") {
    view.innerHTML = `
    <h2>Maintenance Expenses</h2>
    <div id="maintenance-expenses"></div>
  `;

    showExpenses(view.querySelector("#maintenance-expenses"));
  } else {
    view.innerHTML = `
      <h2>My Vehicles</h2>
      <div id="vehicle-list"></div>
    `;

    showVehicles(view.querySelector("#vehicle-list"));
  }
}

// update the dashboard when the route changes
window.addEventListener("hashchange", showDashboardView);

// display the initial dashboard view
showDashboardView();
