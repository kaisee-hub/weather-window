"use strict";
const status = document.querySelector("#status"),
  choices = document.querySelector("#choices"),
  weather = document.querySelector("#weather");
async function get(url) {
  const response = await fetch(url);
  if (!response.ok)
    throw new Error("Weather service unavailable. Try again shortly.");
  return response.json();
}
const conditions = (code) =>
  code === 0
    ? "Clear sky"
    : code < 4
      ? "Cloudy"
      : code < 50
        ? "Fog"
        : code < 70
          ? "Rain"
          : code < 80
            ? "Snow"
            : code < 90
              ? "Showers"
              : "Thunderstorms";
async function show(place) {
  status.textContent = "Loading forecast…";
  choices.replaceChildren();
  weather.replaceChildren();
  try {
    const data = await get(
      "https://api.open-meteo.com/v1/forecast?latitude=" +
        place.latitude +
        "&longitude=" +
        place.longitude +
        "&current=temperature_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3",
    );
    const heading = document.createElement("h2");
    heading.textContent = place.name + ", " + place.country;
    const current = document.createElement("p");
    current.className = "large";
    current.textContent = data.current.temperature_2m + " °C";
    const detail = document.createElement("p");
    detail.textContent =
      conditions(data.current.weather_code) +
      " · Wind " +
      data.current.wind_speed_10m +
      " km/h";
    weather.append(heading, current, detail);
    data.daily.time.forEach((date, i) => {
      const p = document.createElement("p");
      p.textContent =
        date +
        " — " +
        data.daily.temperature_2m_min[i] +
        " to " +
        data.daily.temperature_2m_max[i] +
        " °C";
      weather.append(p);
    });
    status.textContent =
      "Forecast time zone: " +
      data.timezone +
      ". Source: Open-Meteo (CC BY 4.0).";
  } catch (error) {
    status.textContent = error.message;
  }
}
document.querySelector("#search").addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = document.querySelector("#city").value.trim();
  if (!city) return;
  status.textContent = "Finding cities…";
  choices.replaceChildren();
  weather.replaceChildren();
  const submit = event.target.querySelector("button");
  submit.disabled = true;
  try {
    const data = await get(
      "https://geocoding-api.open-meteo.com/v1/search?name=" +
        encodeURIComponent(city) +
        "&count=5&language=en&format=json",
    );
    if (!data.results?.length) {
      status.textContent = "No cities found. Try a nearby city.";
      return;
    }
    status.textContent = "Choose a location:";
    data.results.forEach((place) => {
      const button = document.createElement("button");
      button.textContent = [place.name, place.admin1, place.country]
        .filter(Boolean)
        .join(", ");
      button.addEventListener("click", () => show(place));
      choices.append(button);
    });
  } catch (error) {
    status.textContent = error.message;
  } finally {
    submit.disabled = false;
  }
});
