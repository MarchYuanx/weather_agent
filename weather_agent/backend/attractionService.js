import axios from 'axios';

export async function getAttraction(city, weather) {
  const query = `'${city}' 在'${weather}'天气下最值得去的旅游景点推荐，请推荐3-5个景点，每个景点需要包含名称、推荐理由和适合的活动`;

  try {
    const response = await axios.post('https://api.tavily.com/search', {
      api_key: process.env.TAVILY_API_KEY,
      query: query,
      search_depth: "basic",
      include_answer: true
    });

    if (response.data.answer) {
      const attractions = parseAttractions(response.data.answer);
      return JSON.stringify(attractions);
    }

    const formattedResults = response.data.results?.map((result) =>
      `- ${result.title}: ${result.content}`
    ) || [];

    if (formattedResults.length === 0) {
      return JSON.stringify({
        summary: "抱歉，没有找到相关的旅游景点推荐。",
        attractions: []
      });
    }

    return JSON.stringify({
      summary: "根据搜索为您找到以下信息:",
      attractions: formattedResults.map(text => ({
        name: "未知景点",
        reason: text,
        activities: "待定"
      }))
    });

  } catch (error) {
    return `错误:执行Tavily搜索时出现问题 - ${error.message}`;
  }
}

function parseAttractions(answer) {
  const attractions = [];
  const lines = answer.split('\n').filter(line => line.trim());
  
  let summary = "";
  let inAttractions = false;

  for (const line of lines) {
    if (line.match(/^\d+\./) || line.includes('景点') || line.includes('推荐')) {
      inAttractions = true;
      const match = line.match(/^\d+\.\s*([^：:]+)/);
      const name = match ? match[1].trim() : "未知景点";
      const reason = line.replace(/^\d+\.\s*/, '').trim() || "值得一游";
      attractions.push({
        name: name,
        reason: reason,
        activities: "观光、摄影"
      });
    } else if (!inAttractions && line.length > 10) {
      summary += line + " ";
    }
  }

  if (attractions.length === 0) {
    return {
      summary: answer.substring(0, 200),
      attractions: [{
        name: "推荐景点",
        reason: answer,
        activities: "待定"
      }]
    };
  }

  return {
    summary: summary.trim() || "根据当前天气条件，为您推荐以下景点：",
    attractions: attractions.slice(0, 5)
  };
}
