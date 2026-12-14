import { getVehicles, getMaintenance, saveVehicles } from "./storage.js";
import { loadHeaderFooter } from "./utils.js";
import { resizePhoto } from "./photoHelper.js";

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
    <div class="vehicle-image" id="detail-photo"></div>
    <label for="change-photo" class="change-photo-button">Add / Change Photo</label>
    <input type="file" id="change-photo" accept="image/*" />
    <p></p>
    <p></p>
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
