import { getVehicles, saveVehicles } from "./storage.js";


const form = document.querySelector("#vehicle-form");

form.addEventListener("submit", function (event) {
  event.preventDefault();

const vehicle = {
    id: Date.now(),
  make: document.querySelector("#make").value,
  model: document.querySelector("#model").value,
  year: Number(document.querySelector("#year").value),
  mileage: Number(document.querySelector("#mileage").value),
  nickname: document.querySelector("#nickname").value
};

const vehicles = getVehicles();

vehicles.push(vehicle);

saveVehicles(vehicles);

window.location.href = "/";
});