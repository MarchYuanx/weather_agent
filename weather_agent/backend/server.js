import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { WeatherAgent, getWeather } from './agent.js';
import { historyStore } from './historyStore.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/weather/:city', async (req, res) => {
  const { city } = req.params;

  if (!city) {
    return res.status(400).json({ error: 'City parameter is required' });
  }

  try {
    const weather = await getWeather(city);
    res.json(weather);
  } catch (error) {
    console.error('Weather fetch error:', error.message);
    res.status(500).json({
      error: 'Failed to fetch weather data',
      message: error.message
    });
  }
});

app.get('/api/recommendations/:city', async (req, res) => {
  const { city } = req.params;

  if (!city) {
    return res.status(400).json({ error: 'City parameter is required' });
  }

  try {
    const agent = new WeatherAgent();
    const userPrompt = `请查询${city}的天气，并根据天气推荐3-5个最合适的旅游景点，并进行对比分析。`;

    const result = await agent.run(userPrompt, city);
    res.json(result);
  } catch (error) {
    console.error('Recommendation error:', error);
    res.status(500).json({
      error: '获取推荐失败',
      message: error.message
    });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/api/history', async (req, res) => {
  const { city, weather, recommendations } = req.body;

  if (!city || !weather) {
    return res.status(400).json({ error: 'city and weather are required' });
  }

  try {
    const record = historyStore.add(city, weather, recommendations);
    res.json(record);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/history', (req, res) => {
  try {
    res.json(historyStore.getAll());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/history/:city', (req, res) => {
  try {
    const { city } = req.params;
    res.json(historyStore.getByCity(city));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/history', (req, res) => {
  try {
    const result = historyStore.clear();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Weather API server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
