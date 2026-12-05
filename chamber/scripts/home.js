const eventList = document.querySelector("#event-list");
const businessList = document.querySelector("#featured-businesses");
const weatherIcon = document.querySelector("#weather-icon");
const weatherTemp = document.querySelector("#weather-temp");
const weatherCondition = document.querySelector("#weather-condition");
const weatherDetails = document.querySelector("#weather-details");
const forecastList = document.querySelector("#forecast-list");

const sampleEvents = [
    {
        title: "Business Networking Mixer",
        date: "Friday, 5:00 PM",
        location: "Town Plaza"
    },
    {
        title: "Local Market Day",
        date: "Saturday, 8:00 AM",
        location: "Mangaldan Public Market"
    },
    {
        title: "Small Business Workshop",
        date: "Monday, 9:00 AM",
        location: "Municipal Training Hall"
    },
    {
        title: "Community Clean-Up",
        date: "Wednesday, 7:00 AM",
        location: "Mangaldan Town Plaza"
    },
    {
        title: "Chamber Business Forum",
        date: "Thursday, 3:00 PM",
        location: "Mangaldan Municipal Hall"
    }
];

const apiKey = window.OPENWEATHERMAP_API_KEY || '';
const latitude = 16.06;
const longitude = 120.40;

function escapeHTML(value) {
    const characters = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    };

    return String(value).replace(/[&<>"']/g, (character) => characters[character]);
}

function displayEvents(events) {
    eventList.innerHTML = events.map((event) => `
        <li class="event-item">
            <h3>${escapeHTML(event.title)}</h3>
            <p class="event-date">${escapeHTML(event.date)}</p>
            <p>${escapeHTML(event.location)}</p>
        </li>
    `).join("");
}

function businessCard(member) {
    const phoneLink = member.phone.replace(/[^\d+]/g, "");
    const membershipLevels = { 2: "Silver", 3: "Gold" };

    return `
        <article class="highlight">
            <img src="./images/${encodeURIComponent(member.image)}"
                alt="${escapeHTML(member.name)} logo" loading="lazy">
            <div class="highlight-content">
                <h3>${escapeHTML(member.name)}</h3>
                <p><strong>Address:</strong> ${escapeHTML(member.address)}</p>
                <p><strong>Phone:</strong>
                    <a href="tel:${escapeHTML(phoneLink)}">${escapeHTML(member.phone)}</a>
                </p>
                <p><strong>Website:</strong>
                    <a href="${escapeHTML(member.website)}" target="_blank" rel="noopener">
                        ${escapeHTML(member.website)}
                    </a>
                </p>
                <p><strong>Membership:</strong>
                    <span class="badge badge-level-${member.membershipLevel}">
                        ${membershipLevels[member.membershipLevel]}
                    </span>
                </p>
            </div>
        </article>
    `;
}

function chooseSpotlights(members) {
    const eligibleMembers = members.filter(
        (member) => member.membershipLevel === 2 || member.membershipLevel === 3
    );

    for (let index = eligibleMembers.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [eligibleMembers[index], eligibleMembers[randomIndex]] =
            [eligibleMembers[randomIndex], eligibleMembers[index]];
    }

    return eligibleMembers.slice(0, 3);
}

async function loadBusinesses() {
    try {
        const response = await fetch("./data/members.json");
        if (!response.ok) {
            throw new Error(`Member data request failed: HTTP ${response.status}`);
        }

        const members = await response.json();
        if (!Array.isArray(members)) {
            throw new TypeError("Member data must be an array.");
        }

        const spotlights = chooseSpotlights(members);
        if (spotlights.length < 3) {
            throw new Error("At least three Silver or Gold members are required for spotlights.");
        }

        businessList.innerHTML = spotlights.map(businessCard).join("");
    } catch (error) {
        console.error("Could not load featured businesses:", error);
        businessList.innerHTML = `
            <p class="data-placeholder">Featured businesses could not be loaded.</p>
        `;
    }
}

async function loadWeather() {
    if (!apiKey) {
        weatherCondition.textContent = "Set the OpenWeatherMap API key in final/scripts/weather-config.js.";
        return;
    }

    const url = new URL("https://api.openweathermap.org/data/2.5/weather");
    url.search = new URLSearchParams({
        lat: latitude,
        lon: longitude,
        appid: apiKey,
        units: "metric"
    });

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Weather request failed: HTTP ${response.status}`);
        }

        const data = await response.json();
        const currentWeather = data.weather[0];

        weatherIcon.innerHTML = `
            <img src="https://openweathermap.org/img/wn/${encodeURIComponent(currentWeather.icon)}@2x.png"
                alt="">
        `;
        weatherTemp.textContent = `${Math.round(data.main.temp)}°C`;
        weatherCondition.textContent = currentWeather.description;
        weatherDetails.innerHTML = `
            <li>
                <span>Humidity</span>
                <strong>${data.main.humidity}%</strong>
            </li>
            <li>
                <span>Wind</span>
                <strong>${Math.round(data.wind.speed * 3.6)} km/h</strong>
            </li>
        `;
    } catch (error) {
        console.error("Could not load weather:", error);
        weatherCondition.textContent = "Weather data could not be loaded.";
        weatherDetails.innerHTML = `
            <li>Weather details are unavailable.</li>
        `;
    }
}

function dateKey(date) {
    return [
        date.getUTCFullYear(),
        String(date.getUTCMonth() + 1).padStart(2, "0"),
        String(date.getUTCDate()).padStart(2, "0")
    ].join("-");
}

function getNextThreeDays(entries, timezoneOffset) {
    const today = new Date(Date.now() + timezoneOffset * 1000);
    const todayKey = dateKey(today);
    const dailyForecasts = new Map();

    entries.forEach((entry) => {
        const localDate = new Date((entry.dt + timezoneOffset) * 1000);
        const key = dateKey(localDate);
        if (key <= todayKey) {
            return;
        }

        const localHour = localDate.getUTCHours() + localDate.getUTCMinutes() / 60;
        const distanceFromNoon = Math.abs(localHour - 12);
        const existingForecast = dailyForecasts.get(key);

        if (!existingForecast || distanceFromNoon < existingForecast.distanceFromNoon) {
            dailyForecasts.set(key, { entry, localDate, distanceFromNoon });
        }
    });

    return [...dailyForecasts.entries()]
        .sort(([firstDate], [secondDate]) => firstDate.localeCompare(secondDate))
        .slice(0, 3)
        .map(([, forecast]) => forecast);
}

function renderForecast(forecasts) {
    forecastList.innerHTML = forecasts.map(({ entry, localDate }) => {
        const forecastWeather = entry.weather[0];
        const day = new Intl.DateTimeFormat("en", {
            weekday: "long",
            timeZone: "UTC"
        }).format(localDate);

        return `
            <li>
                <h4>${day}</h4>
                <img src="https://openweathermap.org/img/wn/${encodeURIComponent(forecastWeather.icon)}@2x.png"
                    alt="${escapeHTML(forecastWeather.description)}">
                <p>${Math.round(entry.main.temp)}°C</p>
                <p>${escapeHTML(forecastWeather.description)}</p>
            </li>
        `;
    }).join("");
}

async function loadForecast() {


    const url = new URL("https://api.openweathermap.org/data/2.5/forecast");
    url.search = new URLSearchParams({
        lat: latitude,
        lon: longitude,
        appid: apiKey,
        units: "metric"
    });

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Forecast request failed: HTTP ${response.status}`);
        }

        const data = await response.json();
        if (!Array.isArray(data.list) || !Number.isFinite(data.city?.timezone)) {
            throw new TypeError("Forecast response is missing forecast data or timezone.");
        }

        const forecasts = getNextThreeDays(data.list, data.city.timezone);
        if (forecasts.length !== 3) {
            throw new Error("OpenWeatherMap returned fewer than three forecast days.");
        }

        renderForecast(forecasts);
    } catch (error) {
        console.error("Could not load forecast:", error);
        forecastList.textContent = "Three-day forecast is unavailable.";
    }
}

displayEvents(sampleEvents);
loadBusinesses();
loadWeather();
loadForecast();
