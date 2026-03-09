// SkyFetch Weather Dashboard – Final Version with your API key
const API_KEY = "b9afca4ff0f37f7f1582d5ac278cf57d";

function WeatherApp() {
  this.apiKey = API_KEY;
  this.apiUrl = "https://api.openweathermap.org/data/2.5/weather";
  this.forecastUrl = "https://api.openweathermap.org/data/2.5/forecast";

  // DOM elements
  this.cityInput = document.getElementById("city-input");
  this.searchBtn = document.getElementById("search-btn");
  this.weatherDisplay = document.getElementById("weather-display");
  this.forecastContainer = document.getElementById("forecast-container");
  this.recentSection = document.getElementById("recent-searches-section");
  this.recentContainer = document.getElementById("recent-searches-container");
  this.clearBtn = document.getElementById("clear-history-btn");

  // State
  this.maxRecent = 6;
  this.recentSearches = [];

  this.init();
}

WeatherApp.prototype.init = function () {
  // Load saved data
  this.loadRecentSearches();
  this.loadLastCity();

  // Event listeners
  this.searchBtn.addEventListener("click", () => this.search());
  this.cityInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") this.search();
  });

  // Recent search click
  this.recentContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".recent-search-btn");
    if (btn) {
      const city = btn.dataset.city;
      this.cityInput.value = city;
      this.search();
    }
  });

  // Clear history
  if (this.clearBtn) {
    this.clearBtn.addEventListener("click", () => this.clearHistory());
  }
};

WeatherApp.prototype.search = async function () {
  const city = this.cityInput.value.trim();
  if (!city) return;

  this.showLoading();

  try {
    const [current, forecast] = await Promise.all([
      this.fetchCurrent(city),
      this.fetchForecast(city)
    ]);

    this.displayCurrent(current);
    this.displayForecast(forecast);
    this.saveRecentSearch(city);
    this.saveLastCity(city);

    // Highlight active recent button (optional nice touch)
    document.querySelectorAll(".recent-search-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.city.toLowerCase() === city.toLowerCase());
    });

  } catch (err) {
    this.showError(err.message || "City not found. Please try again.");
  }
};

WeatherApp.prototype.fetchCurrent = async function (city) {
  const res = await fetch(
    `${this.apiUrl}?q=${city}&units=metric&appid=${this.apiKey}`
  );
  if (!res.ok) throw new Error("City not found or API error");
  return res.json();
};

WeatherApp.prototype.fetchForecast = async function (city) {
  const res = await fetch(
    `${this.forecastUrl}?q=${city}&units=metric&appid=${this.apiKey}`
  );
  if (!res.ok) throw new Error("Forecast not available");
  const data = await res.json();
  // One reading per day (every ~8th item)
  const daily = data.list.filter((_, i) => i % 8 === 0);
  return daily.slice(0, 5);
};

WeatherApp.prototype.displayCurrent = function (data) {
  const iconCode = data.weather[0].icon;
  const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

  this.weatherDisplay.innerHTML = `
    <div class="current-weather">
      <h2 class="city-name">${data.name}, ${data.sys.country}</h2>
      <div class="temperature">${Math.round(data.main.temp)}°C</div>
      <img src="${iconUrl}" alt="${data.weather[0].description}" class="weather-icon">
      <div class="description">${data.weather[0].description}</div>
      
      <div class="details">
        <div class="detail-item">
          <i class="fas fa-tint"></i>
          <div>Humidity<br>${data.main.humidity}%</div>
        </div>
        <div class="detail-item">
          <i class="fas fa-wind"></i>
          <div>Wind<br>${data.wind.speed} m/s</div>
        </div>
        <div class="detail-item">
          <i class="fas fa-eye"></i>
          <div>Visibility<br>${(data.visibility / 1000).toFixed(1)} km</div>
        </div>
      </div>
    </div>
  `;
};

WeatherApp.prototype.displayForecast = function (days) {
  this.forecastContainer.innerHTML = "";

  days.forEach(day => {
    const date = new Date(day.dt * 1000);
    const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
    const iconCode = day.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    const card = document.createElement("div");
    card.className = "forecast-card";
    card.innerHTML = `
      <div class="day">${dayName}</div>
      <img src="${iconUrl}" alt="weather" class="icon">
      <div class="temp">${Math.round(day.main.temp)}°C</div>
      <div>${day.weather[0].description}</div>
    `;
    this.forecastContainer.appendChild(card);
  });
};

WeatherApp.prototype.showLoading = function () {
  this.weatherDisplay.innerHTML = `
    <div class="loading">
      <i class="fas fa-cloud-sun-rain fa-spin" style="font-size:4rem;"></i>
      <p>Loading weather data...</p>
    </div>
  `;
  this.forecastContainer.innerHTML = "";
};

WeatherApp.prototype.showError = function (msg) {
  this.weatherDisplay.innerHTML = `
    <div class="error">
      <i class="fas fa-exclamation-triangle" style="font-size:3rem; color:#ef4444;"></i>
      <h3>Oops!</h3>
      <p>${msg}</p>
    </div>
  `;
};

/* ──────────────────────────────────────────────
   Recent Searches + localStorage Features
─────────────────────────────────────────────── */

WeatherApp.prototype.loadRecentSearches = function () {
  const saved = localStorage.getItem("recentSearches");
  if (saved) {
    this.recentSearches = JSON.parse(saved);
    this.renderRecentSearches();
  }
};

WeatherApp.prototype.saveRecentSearch = function (city) {
  if (!city) return;

  // Title case for consistency
  const formatted = city
    .trim()
    .toLowerCase()
    .split(" ")
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  // Remove duplicate (case-insensitive)
  this.recentSearches = this.recentSearches.filter(
    c => c.toLowerCase() !== formatted.toLowerCase()
  );

  this.recentSearches.unshift(formatted);

  if (this.recentSearches.length > this.maxRecent) {
    this.recentSearches.pop();
  }

  localStorage.setItem("recentSearches", JSON.stringify(this.recentSearches));
  this.renderRecentSearches();
};

WeatherApp.prototype.renderRecentSearches = function () {
  this.recentContainer.innerHTML = "";

  if (this.recentSearches.length === 0) {
    this.recentSection.classList.remove("has-searches");
    return;
  }

  this.recentSection.classList.add("has-searches");

  this.recentSearches.forEach(city => {
    const btn = document.createElement("button");
    btn.className = "recent-search-btn";
    btn.textContent = city;
    btn.dataset.city = city;
    this.recentContainer.appendChild(btn);
  });
};

WeatherApp.prototype.clearHistory = function () {
  if (confirm("Clear all recent searches?")) {
    this.recentSearches = [];
    localStorage.removeItem("recentSearches");
    this.renderRecentSearches();
  }
};

WeatherApp.prototype.loadLastCity = function () {
  const last = localStorage.getItem("lastCity");
  if (last) {
    this.cityInput.value = last;
    this.search(); // auto-fetch on page load
  } else {
    this.weatherDisplay.innerHTML = `
      <div style="padding:4rem; text-align:center; color:white;">
        <h2>Welcome to SkyFetch!</h2>
        <p>Enter a city name to get started (e.g. Chennai, Madurai, Coimbatore)</p>
      </div>
    `;
  }
};

WeatherApp.prototype.saveLastCity = function (city) {
  localStorage.setItem("lastCity", city.trim());
};

// Start the app
const app = new WeatherApp();