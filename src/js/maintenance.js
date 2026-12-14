import { getVehicles, getMaintenance, saveMaintenance } from "./storage.js";
import { loadHeaderFooter } from "./utils.js";

loadHeaderFooter();

const params = new URLSearchParams(window.location.search);

const vehicleId = Number(params.get("id"));

const vehicles = getVehicles();

const vehicle = vehicles.find(function (vehicle) {
  return vehicle.id === vehicleId;
});

const selectedVehicle = document.querySelector("#selected-vehicle");

if (vehicle) {
  selectedVehicle.textContent = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;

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
}

loadServices();

const maintenanceForm = document.querySelector("#maintenance-form");

maintenanceForm.addEventListener("submit", function (event) {
  event.preventDefault();

  if (!vehicle) {
    alert("Vehicle not found.");
    return;
  }

  const serviceSelect = document.querySelector("#service");

  const record = {
    id: Date.now(),
    vehicleId: vehicleId,
    service: serviceSelect.options[serviceSelect.selectedIndex].textContent,
    date: document.querySelector("#date").value,
    mileage: Number(document.querySelector("#mileage").value),
    cost: document.querySelector("#cost").value,
    notes: document.querySelector("#notes").value,
  };

  const maintenance = getMaintenance();

  maintenance.push(record);

  saveMaintenance(maintenance);

  window.location.href = `/vehicle-details/?id=${vehicleId}`;
});
