// Your OpenWeatherMap API Key
const API_KEY = 'b9afca4ff0f37f7f1582d5ac278cf57d';  // Replace with your actual API key
const API_URL = 'https://api.openweathermap.org/data/2.5/weather';

// Function to fetch weather data
function getWeather(city) {
    // Build the complete URL
    const url = `${API_URL}?q=${city}&appid=${API_KEY}&units=metric`;
    
    // Make API call using Axios
    axios.get(url)
        .then(function(response) {
            // Success! We got the data
            console.log('Weather Data:', response.data);
            displayWeather(response.data);
        })
        .catch(function(error) {
            // Something went wrong
            console.error('Error fetching weather:', error);
            document.getElementById('weather-display').innerHTML = 
                '<p class="loading">Could not fetch weather data. Please try again.</p>';
        });
}

// Function to display weather data
function displayWeather(data) {
    // Extract the data we need
    const cityName = data.name;
    const temperature = Math.round(data.main.temp);
    const description = data.weather[0].description;
    const icon = data.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;
    
    // Create HTML to display
    const weatherHTML = `
        <div class="weather-info">
            <h2 class="city-name">${cityName}</h2>
            <img src="${iconUrl}" alt="${description}" class="weather-icon">
            <div class="temperature">${temperature}°C</div>
            <p class="description">${description}</p>
        </div>
    `;
    
    // Put it on the page
    document.getElementById('weather-display').innerHTML = weatherHTML;
}

// Call the function when page loads
getWeather('London');

// Weather App Constructor Function
function WeatherApp(apiKey) {
    // Store the API key (needed for all API requests)
    this.apiKey = apiKey;

    // Store the base API URLs we'll use
    this.apiUrl = 'https://api.openweathermap.org/data/2.5/weather';
    this.forecastUrl = 'https://api.openweathermap.org/data/2.5/forecast';

    // Get references to important DOM elements and store them as properties
    this.searchBtn = document.getElementById('search-btn');
    this.cityInput = document.getElementById('city-input');
    this.weatherDisplay = document.getElementById('weather-display');

    // Automatically initialize event listeners when the object is created
    this.init();
}

// Add methods to the prototype (better for memory/performance)
WeatherApp.prototype.init = function() {
    // Make sure all required elements exist
    if (!this.searchBtn || !this.cityInput || !this.weatherDisplay) {
        console.error('WeatherApp: Required DOM elements not found');
        return;
    }

    // Add click event listener to the search button
    this.searchBtn.addEventListener('click', () => {
        this.handleSearch();
    });

    // Bonus: Allow pressing Enter in the input field to search
    this.cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            this.handleSearch();
        }
    });
};

WeatherApp.prototype.handleSearch = function() {
    const city = this.cityInput.value.trim();

    if (!city) {
        this.showError('Please enter a city name');
        return;
    }

    // Clear previous content & show loading state
    this.weatherDisplay.innerHTML = '<p class="loading">Fetching weather...</p>';

    // Fetch current weather
    this.fetchWeather(city);
};

// You can add more methods later (we'll implement these in next steps)
WeatherApp.prototype.fetchWeather = function(city) {
    // To be implemented - fetch current weather from API
    console.log(`Fetching weather for: ${city}`);
};

WeatherApp.prototype.showError = function(message) {
    this.weatherDisplay.innerHTML = `
        <div class="error-message">
            <p>${message}</p>
        </div>
    `;
};

// Optional: You can add a loading state helper if you want
WeatherApp.prototype.showLoading = function() {
    this.weatherDisplay.innerHTML = '<p class="loading">Loading weather data...</p>';
};