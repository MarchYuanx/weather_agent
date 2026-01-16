import { LLMClient } from './llmClient.js';
import { AGENT_SYSTEM_PROMPT } from './systemPrompt.js';
import { getWeather } from './weatherUtils.js';
import { getAttraction } from './attractionService.js';

export class WeatherAgent {
  constructor() {
    this.llm = new LLMClient();
  }

  async run(userPrompt, city) {
    const promptHistory = [`用户请求: ${userPrompt}\n城市: ${city}`];
    
    let loopCount = 0;
    const maxLoops = 5;

    while (loopCount < maxLoops) {
      loopCount++;
      const fullPrompt = promptHistory.join('\n\n');
      
      console.log(`--- 循环 ${loopCount} ---`);
      const llmOutput = await this.llm.generate(fullPrompt, AGENT_SYSTEM_PROMPT);
      console.log(`模型输出:\n${llmOutput}\n`);
      
      const actionMatch = llmOutput.match(/Action: (.*)/);
      if (!actionMatch) {
        const errorMsg = "错误: 无法解析Action，请确保回复格式为 'Thought: ... Action: ...'";
        console.log(errorMsg);
        promptHistory.push(errorMsg);
        continue;
      }

      promptHistory.push(llmOutput);
      const actionStr = actionMatch[1].trim();

      if (actionStr.startsWith("Finish")) {
        const finalAnswer = actionStr.match(/Finish\[(.*)\]/)?.[1] || "无答案";
        console.log(`任务完成，最终答案: ${finalAnswer}`);
        return this.parseFinalAnswer(finalAnswer);
      }

      const toolMatch = actionStr.match(/(\w+)\(/);
      if (!toolMatch) {
        const errorMsg = "错误: 无法解析工具名称";
        console.log(errorMsg);
        promptHistory.push(errorMsg);
        continue;
      }

      const toolName = toolMatch[1];
      const argsStr = actionStr.match(/\((.*)\)/)?.[1] || "";
      const kwargs = this.parseArgs(argsStr);

      console.log(`Action: ${actionStr}`);
      
      let observation;
      try {
        if (toolName === 'get_weather') {
          observation = await this.getWeatherObservation(kwargs.city || city);
        } else if (toolName === 'get_attraction') {
          observation = await getAttraction(kwargs.city || city, kwargs.weather);
        } else {
          observation = `错误:未定义的工具 '${toolName}'`;
        }
      } catch (error) {
        observation = `工具执行错误: ${error.message}`;
      }

      console.log(`Observation: ${observation}\n${'='.repeat(40)}\n`);
      promptHistory.push(`Observation: ${observation}`);
    }

    return { error: "超过最大循环次数，未能完成任务" };
  }

  parseArgs(argsStr) {
    const kwargs = {};
    const paramMatches = argsStr.matchAll(/(\w+)="([^"]*)"/g);
    for (const match of paramMatches) {
      kwargs[match[1]] = match[2];
    }
    return kwargs;
  }

  async getWeatherObservation(city) {
    try {
      const weather = await getWeather(city);
      return JSON.stringify(weather);
    } catch (error) {
      return `查询天气失败: ${error.message}`;
    }
  }

  parseFinalAnswer(answer) {
    try {
      return JSON.parse(answer);
    } catch {
      return {
        summary: answer,
        attractions: []
      };
    }
  }
}

export { getWeather };
