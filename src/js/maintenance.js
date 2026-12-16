import {
  getVehicles,
  getMaintenance,
  saveMaintenance,
  saveVehicles,
  getTodos,
  saveTodos,
} from "./storage.js";
import { loadHeaderFooter } from "./utils.js";
import { resizePhoto } from "./photoHelper.js";

loadHeaderFooter();

const params = new URLSearchParams(window.location.search);

const vehicleId = Number(params.get("id"));

const todoId = Number(params.get("todoId"));

const plannedTask = getTodos().find(function (todo) {
  return todo.id === todoId && todo.vehicleId === vehicleId;
});

const vehicles = getVehicles();

const vehicle = vehicles.find(function (vehicle) {
  return vehicle.id === vehicleId;
});

const selectedVehicle = document.querySelector("#selected-vehicle");

if (vehicle) {
  selectedVehicle.textContent = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;

  document.querySelector("#mileage").value = vehicle.mileage; // fill in the last recorded mileage

  document.querySelector("#back-to-details").href =
    `/vehicle-details/?id=${vehicleId}`;

  document.querySelector("#cancel-maintenance").href =
    `/vehicle-details/?id=${vehicleId}`;
} else {
  selectedVehicle.textContent = "Vehicle not found.";
}

async function loadServices() {
  const response = await fetch(
    new URL("../data/services.json", import.meta.url),
  );
  const services = await response.json();

  const serviceSelect = document.querySelector("#service");

  services.forEach((service) => {
    const option = document.createElement("option");
    option.value = service.id;
    option.textContent = service.name;
    serviceSelect.appendChild(option);
  });

  // add the planned AI service to the dropdown
  if (plannedTask) {
    const option = document.createElement("option");
    option.value = "planned-service";
    option.textContent = plannedTask.task;
    serviceSelect.appendChild(option);
    option.selected = true;
  }
}

loadServices();

const maintenanceForm = document.querySelector("#maintenance-form");

// fill in notes from the planned maintenance task

if (plannedTask) {
  document.querySelector("#notes").value = plannedTask.task;
}

maintenanceForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  if (!vehicle) {
    alert("Vehicle not found.");
    return;
  }

  const serviceSelect = document.querySelector("#service");

  const receiptFile = document.querySelector("#receipt").files[0];
  let receiptPhoto = "";

  if (receiptFile) {
    try {
      receiptPhoto = await resizePhoto(receiptFile);
    } catch (error) {
      console.error(error);
      alert("Unable to process the receipt image.");
      return;
    }
  }

  const record = {
    id: Date.now(),
    vehicleId: vehicleId,
    service: serviceSelect.options[serviceSelect.selectedIndex].textContent,
    date: document.querySelector("#date").value,
    mileage: Number(document.querySelector("#mileage").value),
    cost: document.querySelector("#cost").value,
    notes: document.querySelector("#notes").value,
    location: document.querySelector("#location").value,
    receipt: receiptPhoto,
  };

  const maintenance = getMaintenance();

  maintenance.push(record);

  try {
    saveMaintenance(maintenance);
  } catch (error) {
    console.error(error);
    alert("Unable to save maintenance. Storage may be full.");
    return;
  }
  if (record.mileage > vehicle.mileage) {
    vehicle.mileage = record.mileage;
    saveVehicles(vehicles);
  }

  // remove the completed task from the to-do list

  if (plannedTask) {
    const updatedTodos = getTodos().filter(function (todo) {
      return todo.id !== plannedTask.id;
    });

    saveTodos(updatedTodos);
  }

  window.location.href = `/vehicle-details/?id=${vehicleId}`;
});
