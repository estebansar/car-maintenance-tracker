import { getVehicles, getMaintenance } from "./storage.js";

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

if (vehicleRecords.length === 0) {
  maintenanceHistory.textContent = "No maintenance records yet.";
} else {
  vehicleRecords.forEach(function (record) {
    const service = document.createElement("div");

    service.innerHTML = `
      <h3></h3>
      <p></p>
      <p></p>
      <p></p>
      <p></p>
    `;

    service.querySelector("h3").textContent = record.service;

    service.querySelectorAll("p")[0].textContent = `Date: ${record.date}`;

    service.querySelectorAll("p")[1].textContent =
      `Mileage: ${record.mileage} miles`;

    service.querySelectorAll("p")[2].textContent =
      `Cost: ${record.cost ? "$" + record.cost : "Not provided"}`;

    service.querySelectorAll("p")[3].textContent =
      `Notes: ${record.notes || "None"}`;

    maintenanceHistory.appendChild(service);
  });
}

if (vehicle) {
  vehicleInfo.innerHTML = `
    <h2></h2>
    <p></p>
    <p></p>
  `;

  vehicleInfo.querySelector("h2").textContent =
    `${vehicle.year} ${vehicle.make} ${vehicle.model}`;

  vehicleInfo.querySelectorAll("p")[0].textContent =
    `Nickname: ${vehicle.nickname || "None"}`;

  vehicleInfo.querySelectorAll("p")[1].textContent =
    `Mileage: ${vehicle.mileage} miles`;
  const maintenanceLink = document.createElement("a");

  maintenanceLink.href = `/add-maintenance/?id=${vehicle.id}`;
  maintenanceLink.textContent = "Add Maintenance";

  vehicleInfo.appendChild(maintenanceLink);
} else {
  vehicleInfo.textContent = "Vehicle not found.";
}
