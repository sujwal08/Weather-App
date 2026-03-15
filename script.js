/* ── Config ───────────────────────────────────────────────────────────────── */
const API_KEY  = "d5d6b407d95f684f9ae354addd254096";
const BASE     = "https://api.openweathermap.org/data/2.5";

/* ── State ────────────────────────────────────────────────────────────────── */
let unit        = "C";
let cachedData  = null;  // { current, forecast }

/* ── Icon + Sky Theme Map ─────────────────────────────────────────────────── */
function getIconAndTheme(id, isDay) {
  // id = OpenWeatherMap condition id (https://openweathermap.org/weather-conditions)
  if (id >= 200 && id < 300) return { icon: "⛈️",  sky: "sky-storm"  };
  if (id >= 300 && id < 400) return { icon: "🌦️",  sky: "sky-rain"   };
  if (id >= 500 && id < 600) {
    if (id === 511)           return { icon: "🌨️",  sky: "sky-snow"   };
                              return { icon: "🌧️",  sky: "sky-rain"   };
  }
  if (id >= 600 && id < 700) return { icon: "❄️",   sky: "sky-snow"   };
  if (id >= 700 && id < 800) return { icon: "🌫️",  sky: "sky-fog"    };
  if (id === 800)             return { icon: isDay ? "☀️" : "🌙", sky: isDay ? "sky-sunny" : "sky-night" };
  if (id === 801)             return { icon: isDay ? "🌤️" : "🌥️", sky: isDay ? "sky-clear" : "sky-night" };
  if (id === 802)             return { icon: "⛅",   sky: "sky-cloudy" };
  if (id >= 803)              return { icon: "☁️",   sky: "sky-cloudy" };
  return { icon: "🌤️", sky: "sky-default" };
}

/* ── Conversion ───────────────────────────────────────────────────────────── */
// API returns °C (units=metric)
function display(celsius) {
  if (unit === "C") return `${Math.round(celsius)}°C`;
  return `${Math.round(celsius * 9/5 + 32)}°F`;
}

function displayShort(celsius) {
  if (unit === "C") return `${Math.round(celsius)}°`;
  return `${Math.round(celsius * 9/5 + 32)}°`;
}

/* ── Date ─────────────────────────────────────────────────────────────────── */
const DAY_SHORT = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function formatFull(timestamp) {
  const d = new Date(timestamp * 1000);
  return d.toLocaleDateString("en-US", { weekday:"long", month:"short", day:"numeric" });
}

/* ── UI helpers ───────────────────────────────────────────────────────────── */
function show(el)  { el.classList.add("visible");    }
function hide(el)  { el.classList.remove("visible"); }

function setTheme(skyClass) {
  document.body.className = "";
  document.body.classList.add(skyClass);
}

function showError(msg) {
  const bar = document.getElementById("error-bar");
  document.getElementById("error-msg").textContent = msg;
  show(bar);
}

function clearError() {
  hide(document.getElementById("error-bar"));
}

/* ── Fetch ────────────────────────────────────────────────────────────────── */
async function fetchWeather() {
  const city = document.getElementById("city-input").value.trim();
  if (!city) return;

  clearError();
  hide(document.getElementById("weather-main"));
  show(document.getElementById("loader"));

  try {
    const [curRes, fcRes] = await Promise.all([
      fetch(`${BASE}/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`),
      fetch(`${BASE}/forecast?q=${encodeURIComponent(city)}&units=metric&cnt=40&appid=${API_KEY}`)
    ]);

    const current  = await curRes.json();
    const forecast = await fcRes.json();

    hide(document.getElementById("loader"));

    // cod is a number for /weather and string "200" for /forecast
    if (Number(current.cod) !== 200) {
      showError(current.message ? capitalize(current.message) : "City not found.");
      return;
    }

    cachedData = { current, forecast };
    render();

  } catch (err) {
    hide(document.getElementById("loader"));
    showError("Network error — open via a local server (not file://).");
    console.error(err);
  }
}

/* ── Render ───────────────────────────────────────────────────────────────── */
function render() {
  if (!cachedData) return;
  const { current, forecast } = cachedData;

  const isDay = current.weather[0].icon.endsWith("d");
  const { icon, sky } = getIconAndTheme(current.weather[0].id, isDay);

  setTheme(sky);

  // Hero
  document.getElementById("location-label").textContent  = `${current.name}, ${current.sys.country}`;
  document.getElementById("temp-display").textContent     = display(current.main.temp);
  document.getElementById("condition-label").textContent  = current.weather[0].description;
  document.getElementById("date-label").textContent       = formatFull(current.dt);
  document.getElementById("weather-emoji").textContent    = icon;

  // Stats
  document.getElementById("humidity").textContent   = `${current.main.humidity}%`;
  document.getElementById("wind").textContent       = `${Math.round(current.wind.speed)} m/s`;
  document.getElementById("feels-like").textContent = display(current.main.feels_like);
  document.getElementById("visibility").textContent = current.visibility
    ? `${(current.visibility / 1000).toFixed(1)} km`
    : "—";

  // Unit buttons
  document.getElementById("btn-c").classList.toggle("active", unit === "C");
  document.getElementById("btn-f").classList.toggle("active", unit === "F");

  // Forecast — group by date, pick midday entry
  const byDate = {};
  forecast.list.forEach(entry => {
    const date = entry.dt_txt.split(" ")[0];
    const hour = parseInt(entry.dt_txt.split(" ")[1]);
    if (!byDate[date]) {
      byDate[date] = entry;
    } else {
      const prevHour = parseInt(byDate[date].dt_txt.split(" ")[1]);
      if (Math.abs(hour - 12) < Math.abs(prevHour - 12)) byDate[date] = entry;
    }
  });

  const fcGrid = document.getElementById("forecast-grid");
  fcGrid.innerHTML = "";

  Object.values(byDate).slice(0, 5).forEach(entry => {
    const d     = new Date(entry.dt * 1000);
    const day   = DAY_SHORT[d.getDay()];
    const { icon: fcIcon } = getIconAndTheme(entry.weather[0].id, true);
    const high  = displayShort(entry.main.temp_max);
    const low   = displayShort(entry.main.temp_min);
    const rain  = Math.round((entry.pop || 0) * 100);

    fcGrid.innerHTML += `
      <div class="fc-card">
        <span class="fc-day">${day}</span>
        <span class="fc-icon">${fcIcon}</span>
        <span class="fc-high">${high}</span>
        <span class="fc-low">${low}</span>
        ${rain > 10 ? `<span class="fc-rain">${rain}%</span>` : ""}
      </div>`;
  });

  show(document.getElementById("weather-main"));
}

/* ── Unit Toggle ──────────────────────────────────────────────────────────── */
function setUnit(u) {
  unit = u;
  render();
}

/* ── Helpers ──────────────────────────────────────────────────────────────── */
function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

/* ── Events ───────────────────────────────────────────────────────────────── */
document.getElementById("search-btn").addEventListener("click", fetchWeather);

document.getElementById("city-input").addEventListener("keydown", e => {
  if (e.key === "Enter") fetchWeather();
});

document.getElementById("btn-c").addEventListener("click", () => setUnit("C"));
document.getElementById("btn-f").addEventListener("click", () => setUnit("F"));

/* ── Init ─────────────────────────────────────────────────────────────────── */
document.getElementById("city-input").value = "Kathmandu";
fetchWeather();
