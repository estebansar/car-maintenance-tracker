export function getVehicles() {
  const vehicles = localStorage.getItem("vehicles");
  return vehicles ? JSON.parse(vehicles) : [];
}

export function saveVehicles(vehicles) {
  localStorage.setItem("vehicles", JSON.stringify(vehicles));
}

export function getMaintenance() {
  const maintenance = localStorage.getItem("maintenance");
  return maintenance ? JSON.parse(maintenance) : [];
}

export function saveMaintenance(maintenance) {
  localStorage.setItem("maintenance", JSON.stringify(maintenance));
}

// maintenance to-do list storage

export function getTodos() {
  const todos = localStorage.getItem("todos");
  return todos ? JSON.parse(todos) : [];
}

export function saveTodos(todos) {
  localStorage.setItem("todos", JSON.stringify(todos));
}
