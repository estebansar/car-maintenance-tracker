export function getVehicles() {
  const vehicles = localStorage.getItem("vehicles");
  return vehicles ? JSON.parse(vehicles) : [];
}

export function saveVehicles(vehicles) {
  localStorage.setItem("vehicles", JSON.stringify(vehicles));
}