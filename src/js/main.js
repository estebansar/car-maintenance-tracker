import { getVehicles } from "./storage.js";

const vehicles = getVehicles();

const vehicleList = document.querySelector("#vehicle-list");
if (vehicles.length === 0) {
  vehicleList.textContent = "No vehicles added yet.";
}

vehicles.forEach(function (vehicle) {
  const vehicleCard = document.createElement("div");

vehicleCard.innerHTML = `
  <h3></h3>
  <p></p>
  <p></p>
`;

vehicleCard.querySelector("h3").textContent =
  `${vehicle.year} ${vehicle.make} ${vehicle.model}`;

vehicleCard.querySelectorAll("p")[0].textContent =
  `Nickname: ${vehicle.nickname || "None"}`;

vehicleCard.querySelectorAll("p")[1].textContent =
  `Mileage: ${vehicle.mileage} miles`;

const detailsLink = document.createElement("a");

detailsLink.textContent = "View Details";
detailsLink.href = `/vehicle-details/?id=${vehicle.id}`;

vehicleCard.appendChild(detailsLink);

  vehicleList.appendChild(vehicleCard);
});