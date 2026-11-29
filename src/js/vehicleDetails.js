import { getVehicles } from "./storage.js";

const params = new URLSearchParams(window.location.search);

const vehicleId = Number(params.get("id"));

const vehicles = getVehicles();

const vehicle = vehicles.find(function (vehicle) {
  return vehicle.id === vehicleId;
});

const vehicleInfo = document.querySelector("#vehicle-info");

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
} else {
  vehicleInfo.textContent = "Vehicle not found.";
}