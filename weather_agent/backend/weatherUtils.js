import axios from 'axios';

export async function getWeather(city) {
  const url = `https://wttr.in/${encodeURIComponent(city)}?format=j1`;

  try {
    const response = await axios.get(url);
    const data = response.data;

    const currentCondition = data.current_condition[0];
    const weatherDesc = currentCondition.weatherDesc[0].value;

    return {
      city,
      weather: weatherDesc,
      tempC: currentCondition.temp_C,
      tempF: currentCondition.temp_F,
      humidity: currentCondition.humidity,
      windspeedKmph: currentCondition.windspeedKmph,
      windDir: currentCondition.winddir16Point
    };

  } catch (error) {
    throw new Error(`查询天气失败: ${error.message}`);
  }
}
