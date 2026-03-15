# 🌤 Sky — Weather App

A clean, responsive weather app built with vanilla HTML, CSS, and JavaScript using the [OpenWeatherMap API](https://openweathermap.org/api).

![Weather App](https://img.shields.io/badge/HTML-CSS-JS-blue?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

---

## ✨ Features

- 🔍 Search any city worldwide
- 🌡️ Current temperature, feels like, humidity, wind speed, visibility
- 📅 5-day forecast with high/low temps and rain probability
- 🎨 Dynamic sky background that changes based on weather condition
- 🌙 Day/night awareness — different theme for clear night vs clear day
- °C / °F toggle
- Smooth animations and glassmorphism UI

---

## 📁 Project Structure

```
weather-app/
├── index.html      # App structure
├── style.css       # Styling, themes, animations
├── script.js       # API calls, logic, rendering
└── README.md
```

---

## 🚀 Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/your-username/weather-app.git
cd weather-app
```

### 2. Add your API key

Open `script.js` and replace the key at the top:

```js
const API_KEY = "your_api_key_here";
```

Get a free key at → [openweathermap.org/api](https://openweathermap.org/api)

> ⚠️ New API keys take up to 2 hours to activate after registration.

### 3. Run locally

You **must** serve the files through a local server — opening `index.html` directly via `file://` will cause CORS errors.

```bash
# Option A — Node (npx, no install needed)
npx serve .

# Option B — Python
python -m http.server 8000

# Option C — VS Code
# Install the "Live Server" extension, right-click index.html → Open with Live Server
```

Then open `http://localhost:3000` (or whichever port) in your browser.

---

## 🔑 Why Can't I Just Open index.html Directly?

Browsers block `fetch()` requests to external APIs when the page is loaded from `file://` due to **CORS (Cross-Origin Resource Sharing)** policy. A local server bypasses this by serving files over `http://localhost`.

---

## 🎨 Sky Themes

The background changes automatically based on weather:

| Condition       | Theme         |
|-----------------|---------------|
| Clear day       | Warm blue     |
| Sunny           | Orange-amber  |
| Cloudy          | Steel grey    |
| Rain            | Deep navy     |
| Thunderstorm    | Dark purple   |
| Snow            | Light grey    |
| Fog / Mist      | Muted slate   |
| Clear night     | Midnight dark |

---

## 🛠 Tech Stack

- **HTML5** — semantic markup
- **CSS3** — glassmorphism, CSS variables, keyframe animations
- **Vanilla JavaScript** — fetch API, DOM manipulation
- **OpenWeatherMap API** — `/weather` and `/forecast` endpoints
- **Google Fonts** — DM Serif Display + DM Sans

---

## 📌 API Endpoints Used

```
GET https://api.openweathermap.org/data/2.5/weather?q={city}&units=metric&appid={key}
GET https://api.openweathermap.org/data/2.5/forecast?q={city}&units=metric&cnt=40&appid={key}
```

---

## ⚙️ Deploying to GitHub Pages

GitHub Pages serves static files over HTTPS, so the CORS issue does **not** apply there — your app will work without a local server once deployed.

```bash
# Push to GitHub
git add .
git commit -m "initial commit"
git push origin main
```

Then go to your repo → **Settings → Pages → Source → main branch / root** and save. Your app will be live at:

```
https://your-username.github.io/weather-app/
```

> ⚠️ Make sure your API key is active before deploying. Also note that the key will be visible in your public JS file — for a production app, use a backend proxy to keep it hidden.

---

## 📄 License

MIT — free to use and modify.
