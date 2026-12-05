// Browser-side API keys are visible to anyone who can access the page.
const OPENWEATHERMAP_API_KEY = window.OPENWEATHERMAP_API_KEY || '';
const WEATHER_LATITUDE = 16.07;
const WEATHER_LONGITUDE = 120.40;
const CURRENT_WEATHER_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_WEATHER_URL = 'https://api.openweathermap.org/data/2.5/forecast';
const OPENWEATHER_ICON_URL = 'https://openweathermap.org/img/wn';
const OPENWEATHER_CITY_URL = 'https://openweathermap.org/city';

// Keep the provider's own weather icon and attribution link visible in the card.
function formatLocalTime(timestamp, timezoneOffset, options) {
    const date = new Date((timestamp + timezoneOffset) * 1000);
    return new Intl.DateTimeFormat(undefined, {
        ...options,
        timeZone: 'UTC'
    }).format(date);
}

function getForecastDays(forecast, timezoneOffset) {
    const grouped = new Map();

    for (const entry of forecast.list || []) {
        const date = new Date((entry.dt + timezoneOffset) * 1000);
        const dateKey = date.toISOString().slice(0, 10);
        const existing = grouped.get(dateKey) || [];
        existing.push(entry);
        grouped.set(dateKey, existing);
    }

    return [...grouped.entries()]
        .slice(0, 3)
        .map(([dateKey, entries]) => {
            const representative = entries.reduce((closest, entry) => {
                const hour = new Date((entry.dt + timezoneOffset) * 1000).getUTCHours();
                const closestHour = new Date((closest.dt + timezoneOffset) * 1000).getUTCHours();
                return Math.abs(hour - 12) < Math.abs(closestHour - 12) ? entry : closest;
            }, entries[0]);

            return {
                dateKey,
                timestamp: representative.dt,
                icon: representative.weather?.[0]?.icon,
                description: representative.weather?.[0]?.description,
                high: Math.round(Math.max(...entries.map((entry) => entry.main.temp_max))),
                low: Math.round(Math.min(...entries.map((entry) => entry.main.temp_min)))
            };
        });
}

function renderWeather(content, weather, forecast) {
    const iconCode = weather.weather?.[0]?.icon;
    const cityId = weather.id;
    const timezoneOffset = Number(weather.timezone) || 0;

    // The icon code and city ID are supplied by OpenWeatherMap. Without either,
    // we cannot show both provider elements required by the weather card.
    if (!iconCode || !Number.isFinite(Number(cityId))) {
        content.classList.add('weather-card__message--error');
        content.textContent = 'Weather details are available, but the provider icon or link is missing.';
        return;
    }

    const summary = document.createElement('div');
    summary.className = 'weather-card__summary';

    const icon = document.createElement('img');
    icon.className = 'weather-card__icon';
    icon.src = `${OPENWEATHER_ICON_URL}/${encodeURIComponent(iconCode)}@2x.png`;
    icon.alt = weather.weather[0].description || 'Current weather';
    icon.width = 100;
    icon.height = 100;

    const details = document.createElement('div');
    details.className = 'weather-card__details';

    const temperature = document.createElement('p');
    temperature.className = 'weather-card__temperature';
    temperature.textContent = `${Math.round(weather.main.temp)}°C`;

    const description = document.createElement('p');
    description.className = 'weather-card__description';
    description.textContent = weather.weather[0].description;

    const location = document.createElement('p');
    location.className = 'weather-card__location';
    location.textContent = [weather.name, weather.sys?.country].filter(Boolean).join(', ');

    const wind = document.createElement('p');
    wind.className = 'weather-card__wind';
    wind.textContent = `${Math.round((weather.wind?.speed || 0) * 3.6)} km/h wind`;

    details.append(temperature, description, wind, location);
    summary.append(icon, details);

    const detailList = document.createElement('dl');
    detailList.className = 'weather-card__details-grid';

    const weatherDetails = [
        ['Feels like', `${Math.round(weather.main.feels_like)}°C`],
        ['Humidity', `${weather.main.humidity}%`],
        ['Pressure', `${weather.main.pressure} hPa`],
        ['Visibility', `${Math.round((weather.visibility || 0) / 1000)} km`],
        ['Sunrise', formatLocalTime(weather.sys?.sunrise || 0, timezoneOffset, { hour: 'numeric', minute: '2-digit' })],
        ['Sunset', formatLocalTime(weather.sys?.sunset || 0, timezoneOffset, { hour: 'numeric', minute: '2-digit' })]
    ];

    for (const [label, value] of weatherDetails) {
        const item = document.createElement('div');
        item.className = 'weather-card__detail';
        const term = document.createElement('dt');
        term.textContent = label;
        const description = document.createElement('dd');
        description.textContent = value;
        item.append(term, description);
        detailList.append(item);
    }

    const forecastSection = document.createElement('section');
    forecastSection.className = 'weather-card__forecast';
    const forecastTitle = document.createElement('h2');
    forecastTitle.textContent = '3-day forecast';
    const forecastGrid = document.createElement('div');
    forecastGrid.className = 'weather-card__forecast-grid';

    for (const day of getForecastDays(forecast, timezoneOffset)) {
        const card = document.createElement('article');
        card.className = 'weather-card__forecast-day';

        const dayName = document.createElement('p');
        dayName.className = 'weather-card__forecast-name';
        dayName.textContent = formatLocalTime(day.timestamp, timezoneOffset, { weekday: 'short' });

        const forecastIcon = document.createElement('img');
        forecastIcon.className = 'weather-card__forecast-icon';
        forecastIcon.src = day.icon
            ? `${OPENWEATHER_ICON_URL}/${encodeURIComponent(day.icon)}@2x.png`
            : '';
        forecastIcon.alt = day.description || 'Forecast';
        forecastIcon.width = 60;
        forecastIcon.height = 60;

        const temperatures = document.createElement('p');
        temperatures.className = 'weather-card__forecast-temperature';
        temperatures.textContent = `${day.high}° / ${day.low}°`;

        card.append(dayName, forecastIcon, temperatures);
        forecastGrid.append(card);
    }

    forecastSection.append(forecastTitle, forecastGrid);

    const footer = document.createElement('div');
    footer.className = 'weather-card__footer';

    const providerLink = document.createElement('a');
    providerLink.href = `${OPENWEATHER_CITY_URL}/${encodeURIComponent(cityId)}`;
    providerLink.target = '_blank';
    providerLink.rel = 'noopener';
    providerLink.textContent = 'OpenWeatherMap';
    providerLink.setAttribute('aria-label', 'Weather details on OpenWeatherMap (opens in a new tab)');

    footer.append(providerLink);
    content.replaceChildren(summary, detailList, forecastSection, footer);
}

export async function loadWeather(content) {
    const missingConfiguration = [];
    if (!OPENWEATHERMAP_API_KEY.trim()) missingConfiguration.push('OPENWEATHERMAP_API_KEY');
    if (!Number.isFinite(WEATHER_LATITUDE) || WEATHER_LATITUDE < -90 || WEATHER_LATITUDE > 90) {
        missingConfiguration.push('a valid WEATHER_LATITUDE');
    }
    if (!Number.isFinite(WEATHER_LONGITUDE) || WEATHER_LONGITUDE < -180 || WEATHER_LONGITUDE > 180) {
        missingConfiguration.push('a valid WEATHER_LONGITUDE');
    }

    if (missingConfiguration.length) {
        content.textContent = `Set ${missingConfiguration.join(' and ')} in scripts/weather-config.js to load current weather.`;
        return;
    }

    content.textContent = 'Loading current weather and 3-day forecast...';
    content.setAttribute('aria-busy', 'true');
    content.classList.remove('weather-card__message--error');

    try {
        const query = new URLSearchParams({
            lat: WEATHER_LATITUDE,
            lon: WEATHER_LONGITUDE,
            appid: OPENWEATHERMAP_API_KEY,
            units: 'metric'
        });

        const [weatherResponse, forecastResponse] = await Promise.all([
            fetch(`${CURRENT_WEATHER_URL}?${query}`),
            fetch(`${FORECAST_WEATHER_URL}?${query}`)
        ]);

        if (!weatherResponse.ok) {
            throw new Error(`Current weather request failed (${weatherResponse.status}). Check the API key and configured location.`);
        }
        if (!forecastResponse.ok) {
            throw new Error(`Forecast request failed (${forecastResponse.status}). Check the API key and configured location.`);
        }

        const [weather, forecast] = await Promise.all([
            weatherResponse.json(),
            forecastResponse.json()
        ]);
        if (
            !weather.name
            || !weather.main
            || !Number.isFinite(Number(weather.main.temp))
            || !Number.isFinite(Number(weather.main.feels_like))
            || !Number.isFinite(Number(weather.main.humidity))
            || !weather.weather?.[0]?.description
        ) {
            throw new Error('The weather service returned an incomplete response.');
        }
        if (!Array.isArray(forecast.list) || !forecast.list.length) {
            throw new Error('The weather service returned an incomplete forecast.');
        }

        renderWeather(content, weather, forecast);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error.';
        content.classList.add('weather-card__message--error');
        content.textContent = `Unable to load current weather. ${message}`;
        console.error('Unable to load current weather.', error);
    } finally {
        content.removeAttribute('aria-busy');
    }
}
