import {
  getVehicles,
  getMaintenance,
  saveVehicles,
  getTodos,
  saveTodos,
} from "./storage.js";
import { loadHeaderFooter } from "./utils.js";
import { resizePhoto } from "./photoHelper.js";
import { getRecommendations } from "./aiHelper.js";

loadHeaderFooter();

const params = new URLSearchParams(window.location.search);

const vehicleId = Number(params.get("id"));

const vehicles = getVehicles();

const vehicle = vehicles.find(function (vehicle) {
  return vehicle.id === vehicleId;
});

const vehicleInfo = document.querySelector("#vehicle-info");
const maintenanceHistory = document.querySelector("#maintenance-history");

const maintenance = getMaintenance();

const vehicleRecords = maintenance.filter(function (record) {
  return record.vehicleId === vehicleId;
});
vehicleRecords.sort(function (a, b) {
  return new Date(b.date) - new Date(a.date);
});

if (vehicleRecords.length === 0) {
  maintenanceHistory.textContent = "No maintenance records yet.";
} else {
  vehicleRecords.forEach(function (record) {
    const service = document.createElement("details");
    service.classList.add("maintenance-receipt");

    service.innerHTML = `
      <summary>
        <h3></h3>
        <div class="receipt-summary">
          <p class="receipt-date"></p>
          <p class="receipt-cost"></p>
        </div>
      </summary>

      <div class="receipt-content">
        <div class="receipt-divider"></div>
        <p class="receipt-mileage"></p>
        <p class="receipt-location"></p>
        <p class="receipt-notes"></p>
      </div>
    `;

    service.querySelector("h3").textContent = record.service;

    service.querySelector(".receipt-date").textContent = `Date: ${record.date}`;

    service.querySelector(".receipt-mileage").textContent =
      `Mileage: ${record.mileage.toLocaleString()} miles`;

    service.querySelector(".receipt-cost").textContent =
      `Cost: ${record.cost ? "$" + record.cost : "Not provided"}`;

    service.querySelector(".receipt-location").textContent =
      `Service Location: ${record.location || "Not provided"}`;

    service.querySelector(".receipt-notes").textContent =
      `Notes: ${record.notes || "None"}`;

    if (record.receipt) {
      const receiptButton = document.createElement("button");
      receiptButton.textContent = "View Receipt";
      receiptButton.classList.add("view-receipt-button");

      const receiptImage = document.createElement("img");
      receiptImage.src = record.receipt;
      receiptImage.alt = "Service receipt";
      receiptImage.classList.add("receipt-image");
      receiptImage.hidden = true;

      receiptButton.addEventListener("click", function () {
        receiptImage.hidden = !receiptImage.hidden;

        receiptButton.textContent = receiptImage.hidden
          ? "View Receipt"
          : "Hide Receipt";
      });

      const receiptContent = service.querySelector(".receipt-content");

      receiptContent.appendChild(receiptButton);
      receiptContent.appendChild(receiptImage);
    }

    maintenanceHistory.appendChild(service);
  });
}

if (vehicle) {
  vehicleInfo.innerHTML = `
    <div class="vehicle-overview">
      <div class="vehicle-photo-panel">
        <div class="vehicle-image" id="detail-photo"></div>
        <label for="change-photo" class="change-photo-button">
          Add / Change Photo
        </label>
        <input type="file" id="change-photo" accept="image/*" />
      </div>

      <div class="vehicle-information">
        <h2></h2>
        <p></p>
        <p></p>
      </div>
    </div>
  `;
  const detailPhoto = document.querySelector("#detail-photo");
  const changePhoto = document.querySelector("#change-photo");

  function showPhoto() {
    detailPhoto.textContent = "";

    if (vehicle.photo) {
      const image = document.createElement("img");
      image.src = vehicle.photo;
      image.alt = `${vehicle.make} ${vehicle.model}`;
      detailPhoto.appendChild(image);
    } else {
      detailPhoto.innerHTML = `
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
  }

  showPhoto();

  changePhoto.addEventListener("change", async function () {
    const file = changePhoto.files[0];

    if (!file) {
      return;
    }

    const previousPhoto = vehicle.photo;

    try {
      vehicle.photo = await resizePhoto(file);
      saveVehicles(vehicles);
      showPhoto();
    } catch (error) {
      vehicle.photo = previousPhoto;
      console.error(error);
      alert("Unable to update the photo.");
    }
  });

  vehicleInfo.querySelector("h2").textContent =
    `${vehicle.year} ${vehicle.make} ${vehicle.model}`;

  const nickname = vehicleInfo.querySelectorAll("p")[0];

  if (vehicle.nickname) {
    nickname.textContent = `Nickname: ${vehicle.nickname}`;
  } else {
    nickname.hidden = true;
  }

  vehicleInfo.querySelectorAll("p")[1].textContent =
    `Mileage: ${vehicle.mileage.toLocaleString()} miles`;
  const maintenanceLink = document.createElement("a");

  maintenanceLink.href = `/add-maintenance/?id=${vehicle.id}`;
  maintenanceLink.textContent = "+ Add Maintenance";
  maintenanceLink.classList.add("add-maintenance-button");

  vehicleInfo
    .querySelector(".vehicle-information")
    .appendChild(maintenanceLink);
} else {
  vehicleInfo.textContent = "Vehicle not found.";
}

const generateButton = document.querySelector("#generate-recommendations");
const aiStatus = document.querySelector("#ai-status");
const aiRecommendations = document.querySelector("#ai-recommendations");

generateButton.addEventListener("click", async function () {
  if (!vehicle) {
    aiStatus.textContent = "Vehicle not found.";
    return;
  }

  generateButton.disabled = true;
  aiStatus.textContent = "Generating maintenance recommendations...";
  aiRecommendations.textContent = "";

  try {
    const recommendations = await getRecommendations(vehicle, vehicleRecords);

    recommendations.forEach(function (recommendation) {
      const item = document.createElement("div");
      item.classList.add("ai-recommendation");

      const text = document.createElement("p");
      text.textContent = recommendation;

      const addButton = document.createElement("button");
      addButton.textContent = "+ Add to To-Do";
      addButton.classList.add("add-todo-button");

      addButton.addEventListener("click", function () {
        const todos = getTodos();

        const exists = todos.some(function (todo) {
          return todo.vehicleId === vehicleId && todo.task === recommendation;
        });

        if (exists) {
          addButton.textContent = "Already Added";
          return;
        }

        todos.push({
          id: Date.now(),
          vehicleId: vehicleId,
          task: recommendation,
        });

        try {
          saveTodos(todos);
          addButton.textContent = "Added";
          addButton.disabled = true;
          showTodos();
        } catch (error) {
          console.error(error);
          aiStatus.textContent = "Unable to save the task.";
        }
      });

      item.appendChild(text);
      item.appendChild(addButton);
      aiRecommendations.appendChild(item);
    });

    aiStatus.textContent = "";
  } catch (error) {
    console.error(error);
    aiStatus.textContent = error.message;
  } finally {
    generateButton.disabled = false;
  }
});

// display planned maintenance tasks

function showTodos() {
  const todoList = document.querySelector("#todo-list");
  todoList.textContent = "";

  const todos = getTodos().filter(function (todo) {
    return todo.vehicleId === vehicleId;
  });

  if (todos.length === 0) {
    todoList.textContent = "No planned maintenance yet.";
    return;
  }

  todos.forEach(function (todo) {
    const item = document.createElement("div");
    item.classList.add("todo-item");

    const text = document.createElement("p");
    text.textContent = todo.task;

    const removeButton = document.createElement("button");
    removeButton.textContent = "Remove";
    removeButton.classList.add("remove-todo-button");

    removeButton.addEventListener("click", function () {
      const updatedTodos = getTodos().filter(function (task) {
        return task.id !== todo.id;
      });

      saveTodos(updatedTodos);
      showTodos();
    });

    const completeButton = document.createElement("button");
    completeButton.textContent = "Complete Service";
    completeButton.classList.add("complete-todo-button");

    completeButton.addEventListener("click", function () {
      window.location.href = `/add-maintenance/?id=${vehicleId}&todoId=${todo.id}`;
    });

    item.appendChild(text);
    item.appendChild(completeButton);
    item.appendChild(removeButton);
    todoList.appendChild(item);
  });
}

showTodos();
