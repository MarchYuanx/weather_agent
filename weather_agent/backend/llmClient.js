import OpenAI from 'openai';

export class LLMClient {
  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: process.env.OPENAI_BASE_URL,
    });
  }

  async generate(prompt, systemPrompt) {
    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ];

    try {
      const response = await this.client.chat.completions.create({
        model: process.env.OPENAI_MODEL,
        messages,
        stream: false
      });

      return response.choices[0]?.message?.content || '错误：未收到模型响应';
    } catch (error) {
      console.error('LLM API 错误:', error.message);
      return `错误：调用语言模型服务时出错 - ${error.message}`;
    }
  }
}
