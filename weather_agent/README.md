# Weather Agent

全栈天气查询应用，基于 weather_agent_old 的功能实现前后端分离架构。

## 技术栈

### 后端
- Node.js + Express
- CORS 支持
- wttr.in 免费天气 API

### 前端
- React 18
- Vite
- Tailwind CSS
- 现代化 UI 设计

## 项目结构

```
weather_agent/
├── backend/           # 后端服务
│   ├── server.js     # Express 服务器
│   ├── package.json  # 后端依赖
│   └── .env.example  # 环境变量示例
└── frontend/         # 前端应用
    ├── src/         # React 源代码
    ├── index.html   # HTML 入口
    └── package.json # 前端依赖
```

## 安装与运行

### 后端启动

```bash
cd backend
npm install
cp .env.example .env  # 配置环境变量（可选）
npm start             # 生产环境
npm run dev           # 开发环境（自动重启）
```

后端服务将在 `http://localhost:3001` 启动

### 前端启动

```bash
cd frontend
npm install
npm run dev           # 开发环境
npm run build         # 生产环境构建
npm run preview       # 预览生产构建
```

前端开发服务器将在 `http://localhost:3000` 启动

## API 端点

### 获取天气数据
```
GET /api/weather/:city
```

参数：
- `city`: 城市名称（必需）

响应示例：
```json
{
  "city": "Beijing",
  "weather": "Sunny",
  "tempC": "15",
  "tempF": "59",
  "humidity": "45",
  "windspeedKmph": "12",
  "windDir": "N"
}
```

### 健康检查
```
GET /health
```

响应示例：
```json
{
  "status": "ok",
  "timestamp": "2024-01-17T00:00:00.000Z"
}
```

## 功能特性

- ✅ 美观的现代化 UI
- ✅ 实时天气查询
- ✅ 显示温度、湿度、风速、风向
- ✅ 动态天气图标
- ✅ 响应式设计
- ✅ 错误处理
- ✅ CORS 跨域支持
- ✅ 无需 API Key（使用 wttr.in 免费服务）

## 安全说明

本应用使用免费的 wttr.in 天气服务，无需 API Key。后端代码中没有硬编码任何敏感信息，所有配置通过环境变量管理。
