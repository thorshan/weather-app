import { 
  Navigation, Loader2, Sun, Moon, Cloud, 
  CloudRain, CloudLightning, CloudDrizzle, Snowflake, 
  CloudFog, CloudSun, CloudMoon, Droplets, Wind,
  Eye, Gauge, Sunrise, Sunset, Thermometer, CloudRainWind
} from "lucide-react";
import { useEffect, useState } from "react";
import axios from "axios";

interface WeatherData {
  id: number;
  temp: number;
  temp_max: number;
  temp_min: number;
  feels_like: number;
  description: string;
  city: string;
  humidity: number;
  windSpeed: number;
  pressure: number;
  visibility: number;
  sunrise: string;
  sunset: string;
  isDay: boolean;
  cloudiness: number;
}

const Main = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const getWeatherIcon = (id: number, isDay: boolean) => {
    const iconSize = 120;
    if (id >= 200 && id < 300) return <CloudLightning size={iconSize} className="text-yellow-400" />;
    if (id >= 300 && id < 400) return <CloudDrizzle size={iconSize} className="text-blue-300" />;
    if (id >= 500 && id < 600) return <CloudRain size={iconSize} className="text-blue-500" />;
    if (id >= 600 && id < 700) return <Snowflake size={iconSize} className="text-white" />;
    if (id >= 700 && id < 800) return <CloudFog size={iconSize} className="text-slate-400" />;
    if (id === 800) return isDay ? <Sun size={iconSize} className="text-orange-400" /> : <Moon size={iconSize} className="text-blue-200" />;
    if (id === 801) return isDay ? <CloudSun size={iconSize} className="text-slate-300" /> : <CloudMoon size={iconSize} className="text-slate-400" />;
    return <Cloud size={iconSize} className="text-slate-400" />;
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const fetchWeather = async (lat: number, lon: number) => {
    const API_KEY = import.meta.env.VITE_API_KEY; 
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;

    try {
      setLoading(true);
      const res = await axios.get(url);
      const { main, weather: details, name, sys, dt, wind, visibility, clouds } = res.data;

      setWeather({
        id: details[0].id,
        temp: Math.round(main.temp),
        temp_max: Math.round(main.temp_max),
        temp_min: Math.round(main.temp_min),
        feels_like: Math.round(main.feels_like),
        description: details[0].description,
        city: name,
        humidity: main.humidity,
        windSpeed: wind.speed,
        pressure: main.pressure,
        visibility: visibility / 1000, // convert to km
        sunrise: formatTime(sys.sunrise),
        sunset: formatTime(sys.sunset),
        isDay: dt > sys.sunrise && dt < sys.sunset,
        cloudiness: clouds.all
      });
    } catch (err) {
        console.error(err)
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
        () => fetchWeather(22.0907, 96.1155),
        { timeout: 10000 }
      );
    }
  }, []);

  return (
    <div className="bg-neutral-950 p-6 md:p-12 text-slate-200 font-sans">
      
      {/* 1. HERO DASHBOARD CARD */}
      <div className="w-full h-100 flex items-center justify-between bg-neutral-900/40 p-12 rounded-[3rem] border border-white/10 backdrop-blur-xl overflow-hidden shadow-2xl">
        <style>
          {`
            @keyframes pulse-slow { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
            .animate-location { animation: pulse-slow 3s infinite ease-in-out; }
            .image-mask {
              mask-image: linear-gradient(to left, black 10%, transparent 90%);
              -webkit-mask-image: linear-gradient(to left, black 10%, transparent 90%);
            }
          `}
        </style>

        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-950/60 z-50 backdrop-blur-sm">
            <Loader2 className="animate-spin text-blue-500 mb-2" size={40} />
            <span className="text-sm font-medium tracking-widest text-blue-400">SYNCING DATA</span>
          </div>
        )}

        <div className="flex flex-col h-full justify-between z-10">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/20 rounded-full animate-location">
                <Navigation size={18} className="text-blue-400 fill-blue-400" />
              </div>
              <span className="text-3xl font-semibold tracking-tight">{weather?.city || "Detecting..."}</span>
            </div>
            <div className="drop-shadow-2xl">
              {weather ? getWeatherIcon(weather.id, weather.isDay) : <Cloud size={120} className="text-slate-700 animate-pulse" />}
            </div>
            <div>
              <h1 className="text-5xl font-bold capitalize tracking-tight">{weather?.description || "---"}</h1>
              <div className="flex items-center gap-6 mt-4">
                <div className="flex flex-col">
                  <span className="text-slate-500 text-[10px] uppercase font-bold tracking-[0.2em]">High</span>
                  <span className="text-2xl font-mono text-slate-300">{weather?.temp_max ?? "--"}&deg;</span>
                </div>
                <div className="h-10 w-[1px] bg-slate-800" />
                <div className="flex flex-col">
                  <span className="text-slate-500 text-[10px] uppercase font-bold tracking-[0.2em]">Low</span>
                  <span className="text-2xl font-mono text-slate-300">{weather?.temp_min ?? "--"}&deg;</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-end text-right">
          <h1 className="text-slate-50 font-black text-[12rem] leading-none tracking-tighter drop-shadow-2xl">
            {weather?.temp ?? "00"}<span className="text-slate-500 text-8xl ml-2 font-light">&deg;</span>
          </h1>
        </div>
      </div>

      {/* 2. DETAILS GRID CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
        <DetailCard icon={<Thermometer className="text-orange-400" />} label="Feels Like" value={`${weather?.feels_like ?? '--'}°`} />
        <DetailCard icon={<Droplets className="text-blue-400" />} label="Humidity" value={`${weather?.humidity ?? '--'}%`} />
        <DetailCard icon={<Wind className="text-teal-400" />} label="Wind Speed" value={`${weather?.windSpeed ?? '--'} m/s`} />
        <DetailCard icon={<Gauge className="text-purple-400" />} label="Pressure" value={`${weather?.pressure ?? '--'} hPa`} />
        <DetailCard icon={<Eye className="text-yellow-200" />} label="Visibility" value={`${weather?.visibility ?? '--'} km`} />
        <DetailCard icon={<CloudRainWind className="text-slate-400" />} label="Cloudiness" value={`${weather?.cloudiness ?? '--'}%`} />
        <DetailCard icon={<Sunrise className="text-amber-400" />} label="Sunrise" value={weather?.sunrise ?? '--'} />
        <DetailCard icon={<Sunset className="text-rose-400" />} label="Sunset" value={weather?.sunset ?? '--'} />
      </div>
    </div>
  );
};

// Sub-component for individual cards
const DetailCard = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string | number }) => (
  <div className="bg-neutral-900/40 border border-white/5 backdrop-blur-md p-6 rounded-[2rem] flex flex-col gap-4 hover:border-white/20 transition-all cursor-default group">
    <div className="flex items-center gap-3">
      <div className="p-2 bg-white/5 rounded-xl group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <span className="text-slate-500 text-xs font-bold uppercase tracking-widest">{label}</span>
    </div>
    <span className="text-2xl font-semibold text-slate-200">{value}</span>
  </div>
);

export default Main;