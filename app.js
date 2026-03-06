const apiKey = "b9afca4ff0f37f7f1582d5ac278cf57d"; // ← replace with your real key
const baseUrl = "https://api.openweathermap.org/data/2.5/weather";

// DOM elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const loading = document.getElementById("loading");
const errorDiv = document.getElementById("error");

// Weather display elements (adjust IDs to match your HTML)
const cityNameEl = document.getElementById("city-name");
const tempEl = document.getElementById("temperature");
const descEl = document.getElementById("description");
const iconEl = document.getElementById("weather-icon");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");

// Hide error/loading by default
function hideMessages() {
  loading.classList.add("hidden");
  errorDiv.classList.add("hidden");
}

function showLoading() {
  hideMessages();
  loading.classList.remove("hidden");
}

function showError(message) {
  hideMessages();
  errorDiv.textContent = message;
  errorDiv.classList.remove("hidden");
}

// Main async function to fetch and display weather
async function fetchAndDisplayWeather(city) {
  if (!city.trim()) {
    showError("Please enter a city name.");
    return;
  }

  showLoading();

  try {
    const response = await fetch(
      `${baseUrl}?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`
    );

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("City not found. Please check the spelling.");
      }
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    // Update UI
    cityNameEl.textContent = `${data.name}, ${data.sys.country}`;
    tempEl.textContent = `${Math.round(data.main.temp)} °C`;
    descEl.textContent = data.weather[0].description;
    iconEl.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    iconEl.alt = data.weather[0].description;
    humidityEl.textContent = `Humidity: ${data.main.humidity}%`;
    windEl.textContent = `Wind: ${data.wind.speed} m/s`;

    hideMessages(); // success → hide loading/error
  } catch (error) {
    console.error(error);
    if (error.message.includes("City not found")) {
      showError(error.message);
    } else {
      showError("Something went wrong. Please try again later.");
    }
  }
}

// Event listeners
searchBtn.addEventListener("click", () => {
  fetchAndDisplayWeather(cityInput.value);
});

// Optional: Search on Enter key
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    fetchAndDisplayWeather(cityInput.value);
  }
});

// Optional: Load a default city when page loads
// fetchAndDisplayWeather("Tambaram");  // or your city