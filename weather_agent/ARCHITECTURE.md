# 智游天气 - 项目架构文档

## 📋 项目概述

智游天气是一个基于AI驱动的智能天气查询与旅游推荐系统，集成了天气查询、景点推荐和历史记录功能。

**作者**: MarchYuanx  
**版本**: 1.0.0  
**年份**: 2026

---

## 🏗️ 整体架构

```
weather_agent/
├── backend/                    # 后端服务 (Node.js + Express)
│   ├── server.js              # Express 服务器主入口
│   ├── agent.js               # Agent 智能代理核心逻辑
│   ├── llmClient.js           # OpenAI 兼容 LLM 客户端
│   ├── attractionService.js   # Tavily 景点推荐服务
│   ├── weatherUtils.js        # wttr.in 天气工具函数
│   ├── historyStore.js        # 历史记录内存存储
│   ├── systemPrompt.js        # LLM 系统提示词
│   ├── .env                   # 环境变量配置（敏感信息）
│   ├── .env.example           # 环境变量示例模板
│   └── package.json           # 后端依赖配置
│
├── frontend/                   # 前端应用 (React 18 + Vite)
│   ├── src/
│   │   ├── App.jsx            # 主应用组件
│   │   ├── App.css            # 应用样式（含动画）
│   │   ├── main.jsx           # React 入口
│   │   └── index.css          # 全局样式
│   ├── index.html             # HTML 入口
│   ├── vite.config.js         # Vite 配置
│   ├── tailwind.config.js     # Tailwind CSS 配置
│   └── package.json           # 前端依赖配置
│
├── README.md                  # 项目说明文档
├── ARCHITECTURE.md            # 本架构文档
└── .gitignore                 # Git 忽略配置
```

---

## 🔧 技术栈

### 后端技术

| 技术 | 版本 | 用途 |
|------|------|------|
| Node.js | - | 运行时环境 |
| Express | 4.18.2 | Web 框架 |
| OpenAI SDK | 6.16.0 | LLM API 客户端 |
| Axios | 1.13.2 | HTTP 请求 |
| CORS | 2.8.5 | 跨域支持 |
| dotenv | 17.2.3 | 环境变量管理 |

### 前端技术

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 18.2.0 | UI 框架 |
| Vite | 5.0.8 | 构建工具 |
| Tailwind CSS | 3.4.0 | CSS 框架 |
| PostCSS | 8.4.32 | CSS 处理 |

### 外部服务

| 服务 | 用途 |
|------|------|
| wttr.in | 免费天气 API |
| DeepSeek | AI 大语言模型 |
| Tavily | 搜索与景点推荐 API |

---

## 🔄 数据流架构

### 查询流程

```
用户输入城市
    ↓
前端发送请求 (/api/recommendations/:city)
    ↓
后端并行处理:
  ├─ 1. 调用 wttr.in 获取天气数据
  │    ↓
  │    返回天气信息
  │
  └─ 2. 启动 Agent 循环:
       ├─ 调用 LLM (DeepSeek) 分析天气
       ├─ 根据天气调用 Tavily 搜索景点
       ├─ 对比多个景点
       └─ 返回推荐结果
    ↓
后端保存历史记录到内存
    ↓
前端接收并展示:
  ├─ 天气卡片（简约设计）
  ├─ 景点推荐（AI 分析）
  └─ 历史记录（弹窗显示）
```

### Agent 工作流程

```
用户提示词 → LLM 思考 → 执行工具 → 观察结果
     ↓                                    ↓
  循环最多5次 ←←←←←←←←←←←←←←←←←←←←←←
     ↓
  收集足够信息
     ↓
  生成最终答案 (JSON 格式)
```

---

## 📡 API 端点设计

### 天气查询

**端点**: `GET /api/weather/:city`

**功能**: 查询指定城市的天气数据

**响应示例**:
```json
{
  "city": "北京",
  "weather": "Clear",
  "tempC": "15",
  "tempF": "59",
  "humidity": "45",
  "windspeedKmph": "12",
  "windDir": "N"
}
```

### 智能推荐

**端点**: `GET /api/recommendations/:city`

**功能**: 根据天气智能推荐旅游景点

**响应示例**:
```json
{
  "summary": "根据当前晴朗天气，推荐以下景点...",
  "attractions": [
    {
      "name": "故宫博物院",
      "reason": "天气晴朗适合户外参观",
      "activities": "参观、拍照"
    }
  ],
  "topRecommendation": "故宫博物院"
}
```

### 历史记录

| 端点 | 方法 | 功能 |
|------|------|------|
| `/api/history` | POST | 保存历史记录 |
| `/api/history` | GET | 获取所有历史 |
| `/api/history/:city` | GET | 按城市查询 |
| `/api/history` | DELETE | 清空历史 |

### 健康检查

**端点**: `GET /health`

**功能**: 检查服务状态

---

## 🎨 前端架构

### 组件结构

```
App.jsx (主组件)
├── 状态管理
│   ├── city - 城市输入
│   ├── weather - 天气数据
│   ├── recommendations - 推荐数据
│   ├── history - 历史记录
│   └── showHistory - 弹窗显示状态
│
├── UI 模块
│   ├── 搜索表单 (城市输入 + 按钮)
│   ├── 天气卡片 (简约布局)
│   ├── 景点推荐列表 (卡片式)
│   └── 历史记录弹窗 (模态框)
│
└── 工具函数
    ├── getWeatherIcon() - 天气图标映射
    ├── getAttractionIcon() - 景点图标映射
    ├── getActivityIcon() - 活动图标映射
    ├── getWeatherBackground() - 动态背景
    └── handleReset() - 重置功能
```

### 样式系统

- **布局**: Tailwind CSS 响应式布局
- **动画**: CSS Keyframes 动画（浮动、渐变、天气效果）
- **主题**: 动态天气背景（晴天/雨天/雪天/多云/雷暴）
- **设计**: 现代简约风格，卡片式设计

### 状态管理

使用 React Hooks (`useState`, `useEffect`) 进行本地状态管理。

---

## 🔐 安全架构

### 环境变量管理

| 文件 | 用途 | 状态 |
|------|------|------|
| `.env` | 实际 API 密钥 | 不提交 Git |
| `.env.example` | 示例配置 | 提交 Git |

### 敏感信息保护

✅ **已实施的安全措施**:

1. **环境变量隔离**: 
   - 所有 API 密钥存储在 `.env` 文件
   - 通过 `process.env` 读取
   - `.env` 已添加到 `.gitignore`

2. **前后端分离**:
   - 前端无敏感信息
   - 所有 API 调用通过后端代理

3. **密钥验证**:
   - 后端启动时验证必需环境变量
   - 缺失时拒绝启动并提示

⚠️ **注意事项**:

- 不要将 `.env` 文件提交到版本控制系统
- 生产环境应使用环境变量或密钥管理服务
- 定期轮换 API 密钥

---

## 📦 模块依赖关系

### 后端依赖图

```
server.js (入口)
    │
    ├─→ agent.js
    │      │
    │      ├─→ llmClient.js
    │      │      └─→ OpenAI API
    │      │
    │      ├─→ attractionService.js
    │      │      └─→ Tavily API
    │      │
    │      ├─→ weatherUtils.js
    │      │      └─→ wttr.in API
    │      │
    │      └─→ systemPrompt.js
    │
    ├─→ historyStore.js
    │      └─→ 内存存储
    │
    └─→ .env (环境变量)
```

### 前端依赖图

```
App.jsx (主组件)
    │
    ├─→ API 调用
    │      ├─→ /api/weather
    │      ├─→ /api/recommendations
    │      └─→ /api/history
    │
    ├─→ 样式
    │      ├─→ Tailwind CSS
    │      └─→ App.css (自定义动画)
    │
    └─→ Vite 开发服务器
```

---

## 🚀 部署架构

### 开发环境

```
Frontend (Vite Dev Server)
    ↓ (Proxy /api/*)
Backend (Express Server:3001)
    ↓
外部服务 (wttr.in, DeepSeek, Tavily)
```

### 生产环境建议

```
用户浏览器
    ↓
Nginx / CDN
    ↓
Frontend Build (静态文件)
    ↓
Backend API (Node.js)
    ↓
外部服务
```

---

## 📊 性能优化

### 前端优化

1. **并行请求**: 天气和推荐同时获取
2. **响应式图片**: 使用适配不同屏幕的尺寸
3. **代码分割**: Vite 自动代码分割
4. **懒加载**: 历史记录按需加载

### 后端优化

1. **内存缓存**: 历史记录存储在内存（最多50条）
2. **请求超时**: 设置合理的超时时间
3. **错误重试**: 网络错误自动重试
4. **异步处理**: 所有 API 调用使用 async/await

---

## 🧪 测试策略

### 单元测试

- **后端模块测试**: 测试各个工具函数和服务
- **前端组件测试**: 使用 React Testing Library

### 集成测试

- **API 端点测试**: 测试所有端点响应
- **端到端测试**: 完整查询流程测试

### 手动测试清单

- [ ] 天气查询功能
- [ ] 景点推荐功能
- [ ] 历史记录保存
- [ ] 历史记录清空
- [ ] 响应式布局
- [ ] 动画效果
- [ ] 错误处理

---

## 🔄 版本历史

### v1.0.0 (2026-01-17)

- ✅ 天气查询功能
- ✅ AI 智能景点推荐
- ✅ Agent 循环逻辑
- ✅ 历史记录管理
- ✅ 动态天气背景
- ✅ 响应式设计
- ✅ 弹窗式历史记录
- ✅ 安全配置（环境变量）

---

## 👨‍💻 作者信息

**作者**: MarchYuanx  
**年份**: 2026  
**联系方式**: [请根据实际情况填写]

---

## 📄 许可证

ISC License

---

## 🙏 致谢

感谢以下开源项目和服务的支持：

- [React](https://reactjs.org/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Express](https://expressjs.com/)
- [wttr.in](https://wttr.in/)
- [DeepSeek](https://deepseek.com/)
- [Tavily](https://tavily.dev/)
