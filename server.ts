import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const FOOTBALL_DATA_API_URL = "https://api.football-data.org/v4";
const API_KEY = process.env.FOOTBALL_DATA_API_KEY || "8f3cb2c1f6434549a648d8c8b8d4eed7";

// simple in-memory cache
const cache: { [key: string]: { data: any, timestamp: number } } = {};
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

async function fetchWithCache(url: string) {
  if (cache[url] && (Date.now() - cache[url].timestamp < CACHE_TTL)) {
    return cache[url].data;
  }
  
  if (!API_KEY) throw new Error("API Key Missing");

  // Rate limiting helper: wait 600ms between calls
  await new Promise(resolve => setTimeout(resolve, 600));

  const response = await axios.get(url, {
    headers: { "X-Auth-Token": API_KEY }
  });
  
  cache[url] = {
    data: response.data,
    timestamp: Date.now()
  };
  
  return response.data;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Proxy Routes
  app.get("/api/matches", async (req, res) => {
    try {
      if (!API_KEY) {
        return res.status(500).json({ error: "API Key Missing", details: "Please configure FOOTBALL_DATA_API_KEY in the Secrets panel." });
      }

      const dateFrom = "2026-05-12";
      const dateTo = "2026-07-15";

      // Fetch sequentially with delay/cache to avoid 429
      const premierLeagueData = await fetchWithCache(`${FOOTBALL_DATA_API_URL}/competitions/PL/matches?dateFrom=${dateFrom}&dateTo=${dateTo}`).catch(() => ({ matches: [] }));
      const laLigaData = await fetchWithCache(`${FOOTBALL_DATA_API_URL}/competitions/PD/matches?dateFrom=${dateFrom}&dateTo=${dateTo}`).catch(() => ({ matches: [] }));
      const bundesligaData = await fetchWithCache(`${FOOTBALL_DATA_API_URL}/competitions/BL1/matches?dateFrom=${dateFrom}&dateTo=${dateTo}`).catch(() => ({ matches: [] }));
      const serieAData = await fetchWithCache(`${FOOTBALL_DATA_API_URL}/competitions/SA/matches?dateFrom=${dateFrom}&dateTo=${dateTo}`).catch(() => ({ matches: [] }));
      const ligue1Data = await fetchWithCache(`${FOOTBALL_DATA_API_URL}/competitions/FL1/matches?dateFrom=${dateFrom}&dateTo=${dateTo}`).catch(() => ({ matches: [] }));
      const worldCupData = await fetchWithCache(`${FOOTBALL_DATA_API_URL}/competitions/WC/matches?dateFrom=${dateFrom}&dateTo=${dateTo}`).catch(() => ({ matches: [] }));

      const premierLeague = premierLeagueData.matches;
      const laLiga = laLigaData.matches;
      const bundesliga = bundesligaData.matches;
      const serieA = serieAData.matches;
      const ligue1 = ligue1Data.matches;
      const worldCup = worldCupData.matches;

      if (premierLeague.length === 0 && laLiga.length === 0 && bundesliga.length === 0 && serieA.length === 0 && ligue1.length === 0 && worldCup.length === 0) {
        return res.status(429).json({ error: "API Rate limited or no matches found. Please try again in 1 minute." });
      }

      res.json({ premierLeague, laLiga, bundesliga, serieA, ligue1, worldCup });
    } catch (error: any) {
      console.error("Match Fetch Error:", error.response?.data || error.message);
      res.status(500).json({ 
        error: "Failed to fetch matches", 
        details: error.response?.data || error.message 
      });
    }
  });

  app.get("/api/matches/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const data = await fetchWithCache(`${FOOTBALL_DATA_API_URL}/matches/${id}`);
      res.json(data);
    } catch (error: any) {
      res.status(error.response?.status || 500).json({ error: "Failed to fetch match details" });
    }
  });

  app.get("/api/standings/:leagueCode", async (req, res) => {
    try {
      const { leagueCode } = req.params;
      const data = await fetchWithCache(`${FOOTBALL_DATA_API_URL}/competitions/${leagueCode}/standings`);
      res.json(data);
    } catch (error: any) {
      if (error.response?.status === 403) {
        console.warn(`Competition ${req.params.leagueCode} is restricted (403). Returning empty standings.`);
        return res.json({ standings: [] });
      }
      if (error.response?.status === 429) {
        console.warn(`Rate limit reached (429) for ${req.params.leagueCode}. Returning empty standings.`);
        return res.json({ standings: [] });
      }
      console.error(`Standings Error (${req.params.leagueCode}):`, error.response?.data || error.message);
      res.status(error.response?.status || 500).json({ error: "Failed to fetch standings", details: error.response?.data });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
