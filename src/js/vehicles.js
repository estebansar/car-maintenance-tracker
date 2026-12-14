import { getVehicles, saveVehicles } from "./storage.js";
import { loadHeaderFooter } from "./utils.js";
import { resizePhoto } from "./photoHelper.js";

loadHeaderFooter();

const form = document.querySelector("#vehicle-form");

const photoInput = document.querySelector("#photo");
const photoPreview = document.querySelector("#photo-preview");

let vehiclePhoto = "";

photoInput.addEventListener("change", async function () {
  const file = photoInput.files[0];

  if (!file) {
    return;
  }

  try {
    vehiclePhoto = await resizePhoto(file);
    photoPreview.src = vehiclePhoto;
    photoPreview.hidden = false;
  } catch (error) {
    console.error(error);
    alert("Unable to load the photo. Please try another image.");
  }
});

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const vehicle = {
    id: Date.now(),
    make: document.querySelector("#make").value,
    model: document.querySelector("#model").value,
    year: Number(document.querySelector("#year").value),
    mileage: Number(document.querySelector("#mileage").value),
    nickname: document.querySelector("#nickname").value,
    photo: vehiclePhoto,
  };

  const vehicles = getVehicles();

  vehicles.push(vehicle);

  try {
    saveVehicles(vehicles);
    window.location.href = "/";
  } catch (error) {
    console.error(error);
    alert("Unable to save the vehicle. Please try a smaller photo.");
  }
});
