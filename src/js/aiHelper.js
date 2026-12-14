import { getTodos } from "./storage.js";

export async function getRecommendations(vehicle, records) {
  if (typeof LanguageModel === "undefined") {
    throw new Error("Built-in AI is not supported in this browser.");
  }

  const availability = await LanguageModel.availability();

  if (availability === "unavailable") {
    throw new Error("AI is not available on this device.");
  }

  const history = records.map(function (record) {
    return {
      service: record.service,
      date: record.date,
      mileage: record.mileage,
    };
  });

  // get existing planned maintenance
  const plannedTasks = getTodos()
    .filter((todo) => todo.vehicleId === vehicle.id)
    .map((todo) => todo.task);

  // get regular maintenance intervals
  const response = await fetch(
    new URL("../data/services.json", import.meta.url),
  );

  const services = await response.json();

  const upcomingServices = services
    .filter(
      (service) =>
        service.intervalMiles !== null &&
        records.some((record) => record.service === service.name),
    )
    .map((service) => service.name);

  const session = await LanguageModel.create();

  const prompt = `
    Vehicle: ${vehicle.year} ${vehicle.make} ${vehicle.model}
    Current mileage: ${vehicle.mileage}
    Maintenance history: ${JSON.stringify(history)}
    Upcoming maintenance services: ${JSON.stringify(upcomingServices)}
    Existing planned tasks: ${JSON.stringify(plannedTasks)}

    Suggest three relevant maintenance checks.
    Consider the recorded maintenance history.
    Avoid repeating upcoming services and existing planned tasks.
    Do not assume missing records mean neglected maintenance.
    Do not diagnose mechanical problems.

    Return only a JSON array of three short recommendation strings.
    Do not include markdown or additional text.
    `;

  try {
    const response = await session.prompt(prompt);
    const cleanedResponse = response
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const recommendations = JSON.parse(cleanedResponse);

    if (
      !Array.isArray(recommendations) ||
      !recommendations.every((item) => typeof item === "string")
    ) {
      throw new Error("Unexpected AI response.");
    }

    return recommendations.slice(0, 3);
  } finally {
    session.destroy();
  }
}
