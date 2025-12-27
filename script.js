const API_KEY = "e7324bce00f32f81396b16f07e213bef";
const BASE_URL = "https://api.openweathermap.org/data/2.5";

// DOM Elements
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const locationBtn = document.getElementById("location-btn");
const locationElement = document.getElementById("location");
const dateElement = document.getElementById("date");
const tempElement = document.getElementById("temp");
const conditionsElement = document.getElementById("conditions");
const weatherIcon = document.getElementById("weather-icon");
const feelsLikeElement = document.getElementById("feels-like");
const humidityElement = document.getElementById("humidity");
const windElement = document.getElementById("wind");
const forecastElement = document.getElementById("forecast");
const loadingElement = document.getElementById("loading");

// Initialize
document.addEventListener("DOMContentLoaded", () => {
    getLocationWeather();
});

// Event Listeners
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city) getWeatherByCity(city);
});

locationBtn.addEventListener("click", getLocationWeather);

cityInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        const city = cityInput.value.trim();
        if (city) getWeatherByCity(city);
    }
});

// Functions
function showLoading() {
    loadingElement.style.display = "flex";
}

function hideLoading() {
    loadingElement.style.display = "none";
}

function updateDateTime() {
    const now = new Date();
    const options = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    };
    dateElement.textContent = now.toLocaleDateString("en-US", options);
}

async function getWeatherByCity(city) {
    showLoading();
    try {
        const currentResponse = await fetch(
            `${BASE_URL}/weather?q=${city}&units=metric&appid=${API_KEY}`
        );
        const currentData = await currentResponse.json();

        if (currentData.cod !== 200) throw new Error(currentData.message);

        const forecastResponse = await fetch(
            `${BASE_URL}/forecast?q=${city}&units=metric&appid=${API_KEY}`
        );
        const forecastData = await forecastResponse.json();

        updateWeatherUI(currentData, forecastData);
    } catch (error) {
        alert(`Error: ${error.message}`);
        hideLoading();
    }
}

async function getLocationWeather() {
    showLoading();
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            async ({ coords: { latitude, longitude } }) => {
                try {
                    const currentResponse = await fetch(
                        `${BASE_URL}/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`
                    );
                    const currentData = await currentResponse.json();

                    const forecastResponse = await fetch(
                        `${BASE_URL}/forecast?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`
                    );
                    const forecastData = await forecastResponse.json();

                    updateWeatherUI(currentData, forecastData);
                } catch (error) {
                    alert(`Error: ${error.message}`);
                    hideLoading();
                }
            },
            (error) => {
                alert(`Geolocation error: ${error.message}`);
                getWeatherByCity("London");
            }
        );
    } else {
        alert("Geolocation is not supported by your browser");
        getWeatherByCity("London");
    }
}

function updateWeatherUI(currentData, forecastData) {
    locationElement.textContent = `${currentData.name}, ${currentData.sys.country}`;
    updateDateTime();
    tempElement.textContent = `${Math.round(currentData.main.temp)}°C`;
    conditionsElement.textContent = currentData.weather[0].description;
    weatherIcon.src = `https://openweathermap.org/img/wn/${currentData.weather[0].icon}@2x.png`;
    weatherIcon.alt = currentData.weather[0].main;

    feelsLikeElement.textContent = `Feels like: ${Math.round(currentData.main.feels_like)}°C`;
    humidityElement.textContent = `Humidity: ${currentData.main.humidity}%`;
    windElement.textContent = `Wind: ${Math.round(currentData.wind.speed * 3.6)} km/h`;

    updateForecast(forecastData);
    hideLoading();
}

function updateForecast(forecastData) {
    const dailyForecast = {};

    forecastData.list.forEach((item) => {
        const date = new Date(item.dt * 1000);
        const dateKey = date.toISOString().split("T")[0]; // "YYYY-MM-DD"
        if (!dailyForecast[dateKey]) {
            dailyForecast[dateKey] = [];
        }
        dailyForecast[dateKey].push(item);
    });

    const todayUTCKey = new Date().toISOString().split("T")[0];
    const forecastDays = Object.keys(dailyForecast)
        .sort() // ensures date order
        .filter(date => date !== todayUTCKey)
        .slice(0, 5);


    forecastElement.innerHTML = "";

    forecastDays.forEach((dateKey) => {
        const dayData = dailyForecast[dateKey];
        const date = new Date(dateKey);
        const dayName = date.toLocaleDateString("en-US", { weekday: "short" });

        const dayHigh = Math.max(...dayData.map(item => item.main.temp_max));
        const dayLow = Math.min(...dayData.map(item => item.main.temp_min));
        const dayIcon = dayData[Math.floor(dayData.length / 2)].weather[0].icon;
        const weatherMain = dayData[0].weather[0].main;

        const forecastItem = document.createElement("div");
        forecastItem.className = "forecast-item";
        forecastItem.innerHTML = `
            <div class="forecast-day">${dayName}</div>
            <div class="forecast-icon">
                <img src="https://openweathermap.org/img/wn/${dayIcon}.png" alt="${weatherMain}">
            </div>
            <div class="forecast-temp">
                <span class="forecast-high">${Math.round(dayHigh)}°</span>
                <span class="forecast-low">${Math.round(dayLow)}°</span>
            </div>
        `;
        forecastElement.appendChild(forecastItem);
    });
}
