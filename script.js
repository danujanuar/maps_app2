const apiKey = "ac98ba7a30918d4f8e5480ecc525f8c2";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherInfo = document.getElementById("weatherInfo");
const errorMessage = document.getElementById("errorMessage");
const initialMessage = document.getElementById("initialMessage");

const cityNameEl = document.getElementById("cityName");
const weatherIconEl = document.getElementById("weatherIcon");
const temperatureEl = document.getElementById("temperature");
const descriptionEl = document.getElementById("description");
const humidityEl = document.getElementById("humidity");
const windSpeedEl = document.getElementById("windSpeed");

let map; // variabel global untuk peta
let marker; // untuk marker tunggal

searchBtn.addEventListener("click", handleSearch);
cityInput.addEventListener("keyup", (e) => {
  if (e.key === "Enter") handleSearch();
});

function handleSearch() {
  const location = cityInput.value.trim();
  if (location) {
    getCoordinates(location);
  }
}

// 🔍 Cari koordinat dari nama kota atau jalan
async function getCoordinates(location) {
  weatherInfo.classList.add("hidden");
  errorMessage.classList.add("hidden");
  initialMessage.classList.add("hidden");

  const geoUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}&limit=1`;

  try {
    const res = await fetch(geoUrl);
    const data = await res.json();

    if (data.length === 0) throw new Error("Lokasi tidak ditemukan");

    const { lat, lon, display_name } = data[0];
    getWeather(lat, lon, display_name);
  } catch (err) {
    errorMessage.classList.remove("hidden");
  }
}

// 🌤 Ambil data cuaca berdasarkan koordinat
async function getWeather(lat, lon, displayName) {
  const apiUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=id`;

  try {
    const res = await fetch(apiUrl);
    if (!res.ok) throw new Error("Data cuaca tidak ditemukan");
    const data = await res.json();
    updateUI(data, displayName, lat, lon);
  } catch (err) {
    errorMessage.classList.remove("hidden");
  }
}

// 🖥 Update tampilan
function updateUI(data, displayName, lat, lon) {
  const { main, weather, wind } = data;

  cityNameEl.textContent = displayName;
  temperatureEl.textContent = `${Math.round(main.temp)}°C`;
  descriptionEl.textContent = weather[0].description;
  humidityEl.textContent = `${main.humidity}%`;
  windSpeedEl.textContent = `${Math.round(wind.speed)} km/h`;
  weatherIconEl.src = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;

  weatherInfo.classList.remove("hidden");

  showMap(lat, lon, displayName);
}

// 🗺️ Tampilkan peta
function showMap(lat, lon, displayName) {
  if (!map) {
    map = L.map("map").setView([lat, lon], 15);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
    }).addTo(map);
  } else {
    map.setView([lat, lon], 15);
  }

  // Hapus marker lama kalau ada
  if (marker) {
    map.removeLayer(marker);
  }

  marker = L.marker([lat, lon])
    .addTo(map)
    .bindPopup(`<b>${displayName}</b>`)
    .openPopup();
}
