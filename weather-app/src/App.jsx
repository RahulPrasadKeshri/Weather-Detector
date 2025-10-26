import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [error, setError] = useState("");
  const [localTime, setLocalTime] = useState("");

  // ✅ only keep API key here
  const API_KEY = "4c2d3efe3d7f69e9e13dff6b64f809cd"; // replace with your OpenWeather API key

  // 🌈 Background theme based on weather + time
  const getBackgroundClass = () => {
    if (!weather) return "from-sky-400 to-indigo-700";

    const condition = weather.weather[0].main.toLowerCase();
    const now = Math.floor(Date.now() / 1000);
    const isDay = now > weather.sys.sunrise && now < weather.sys.sunset;

    let theme = isDay ? "from-sky-400 to-blue-600" : "from-gray-900 to-black";

    if (condition.includes("cloud")) {
      theme = isDay ? "from-gray-300 to-blue-500" : "from-gray-700 to-gray-900";
    } else if (condition.includes("rain") || condition.includes("drizzle")) {
      theme = isDay ? "from-blue-400 to-gray-600" : "from-gray-800 to-black";
    } else if (condition.includes("snow")) {
      theme = "from-blue-100 to-gray-300";
    } else if (condition.includes("clear")) {
      theme = isDay ? "from-yellow-300 to-orange-500" : "from-gray-800 to-black";
    } else if (condition.includes("thunder")) {
      theme = "from-purple-700 to-gray-900";
    }

    return theme;
  };

  // ⏰ Helper: calculate city local time
  const getLocalTime = (timezone) => {
  if (timezone === undefined) return "";

  // Current UTC time (ms)
  const utc = Date.now() + new Date().getTimezoneOffset() * 60000;

  // City local time (ms)
  const local = new Date(utc + timezone * 1000);

  return local.toLocaleString("en-IN", {
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    day: "numeric",
    month: "short",
  });
};


  // Auto-refresh clock every second
  useEffect(() => {
    if (weather) {
      const interval = setInterval(() => {
        setLocalTime(getLocalTime(weather.timezone));
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [weather]);

  // 🌦 Fetch weather + forecast
  const fetchWeather = async () => {
    try {
      const current = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
      );

      const forecastRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
      );

      const dailyData = forecastRes.data.list.filter((_, i) => i % 8 === 0);

      const chartData = dailyData.map((item) => ({
        date: new Date(item.dt_txt).toLocaleDateString("en-US", {
          weekday: "short",
        }),
        temp: item.main.temp,
      }));

      setWeather(current.data);
      setForecast(chartData);
      setLocalTime(getLocalTime(current.data.timezone));
      setError("");
    } catch (err) {
      console.error(err.response?.data || err.message);
      setError("City not found");
      setWeather(null);
      setForecast([]);
    }
  };

  return (
    <div
      className={`relative flex items-center justify-center min-h-screen bg-gradient-to-br ${getBackgroundClass()} text-white overflow-hidden transition-all duration-1000`}
    >
      {/* ☁️ Clouds if cloudy */}
      {weather && weather.weather[0].main.toLowerCase().includes("cloud") && (
        <div className="absolute inset-0 overflow-hidden">
          <div className="cloud absolute top-10 left-[-200px] w-64 h-32 bg-white/60 rounded-full blur-2xl animate-cloud"></div>
          <div className="cloud absolute top-40 left-[-300px] w-72 h-36 bg-white/50 rounded-full blur-2xl animate-cloud-slow"></div>
          <div className="cloud absolute top-72 left-[-250px] w-80 h-40 bg-white/70 rounded-full blur-3xl animate-cloud"></div>
        </div>
      )}

      {/* 🌧 Rain effect */}
      {weather &&
        (weather.weather[0].main.toLowerCase().includes("rain") ||
          weather.weather[0].main.toLowerCase().includes("drizzle")) && (
          <div className="rain absolute inset-0 pointer-events-none"></div>
        )}

      {/* ❄️ Snow effect */}
      {weather && weather.weather[0].main.toLowerCase().includes("snow") && (
        <div className="snow absolute inset-0 pointer-events-none"></div>
      )}

      <div className="bg-white/20 backdrop-blur-lg p-8 rounded-2xl shadow-lg w-[420px] z-10">
        <h1 className="text-2xl font-bold mb-4 text-center">🌦 Weather App</h1>

        {/* Search box */}
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            placeholder="Enter city..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl text-black"
          />
          <button
            onClick={fetchWeather}
            className="bg-blue-600 px-4 py-2 rounded-xl hover:bg-blue-800 transition"
          >
            Search
          </button>
        </div>

        {error && <p className="text-red-400 text-center">{error}</p>}

        {/* Current weather */}
        {weather && (
          <div className="text-center mt-4">
            <h2 className="text-xl font-semibold">
              {weather.name}, {weather.sys.country}
            </h2>
            <p className="text-sm opacity-80">Local Time: {localTime}</p>
            <p className="text-4xl font-bold">{weather.main.temp}°C</p>
            <p className="capitalize">{weather.weather[0].description}</p>
            <p>
              Humidity: {weather.main.humidity}% | Wind:{" "}
              {(weather.wind.speed * 3.6).toFixed(1)} km/h
            </p>
          </div>
        )}

        {/* Forecast chart */}
        {forecast.length > 0 && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-center mb-2">
              5-Day Forecast
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={forecast}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff30" />
                <XAxis dataKey="date" stroke="#fff" />
                <YAxis stroke="#fff" />
                <Tooltip
                  contentStyle={{ backgroundColor: "rgba(255,255,255,0.8)" }}
                />
                <Line
                  type="monotone"
                  dataKey="temp"
                  stroke="#fff"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
