# 职业发展潜力发现平台

> 帮助职场人发现被忽略的潜在能力，找到职业发展新方向

## 📋 项目简介

这是一个面向职场瓶颈期与职业迷茫人群的简历拆解分析平台。不同于传统的简历评分系统，我们专注于帮助用户**深度挖掘自身潜力**，发现那些"习以为常却未被认知"的能力和优势。

### 核心理念

> "时间投入从不说谎" - 人们通过长期投入（甚至包括兴趣爱好）积累专业知识和技能。

## ✨ 核心功能

### 1. 简历智能拆解
- 自动解析 PDF、DOC/DOCX 格式简历
- 提取基本信息、工作经历、专业技能
- 智能识别个人亮点与成就（包含量化数据的成就语句）
- 分析信息完整性与改进建议

### 2. 职位匹配度分析
- 支持多种目标职位选择
- 技能匹配度分析
- 经验匹配度评估
- 个性化提升建议

### 3. 能力深度挖掘
- 基于简历和自我总结的综合分析
- 识别专业技能与软技能
- 发现"隐藏能力"（如：品鉴能力、策略思维、审美能力等）
- 分析时间投入与能力积累的关系

### 4. 职业发展建议
三个方向的专业指导：
- **深耕现有领域**：如何在当前职业道路上持续提升
- **能力突破**：如何更好地应用现有能力实现职业跃迁
- **赛道转换**：如何开拓新方向实现职业转型

## 🛠️ 技术栈

### 前端
- React 18
- Tailwind CSS 3
- Lucide React Icons
- React Router v6
- Axios

### 后端
- Node.js + Express
- JSON Web Token (JWT) 认证
- Multer 文件上传
- pdf-parse (PDF 解析)
- mammoth (DOC/DOCX 解析)

## 🚀 快速开始

### 环境要求
- Node.js >= 16.0.0
- npm >= 8.0.0

### 安装步骤

```bash
# 1. 克隆项目
git clone <your-repo-url>
cd career-platform

# 2. 安装后端依赖
cd backend
npm install

# 3. 安装前端依赖
cd ../frontend
npm install
```

### 启动项目

```bash
# 方式一：使用启动脚本（推荐）
./start.sh

# 方式二：手动启动
# 终端1 - 启动后端
cd backend
npm start

# 终端2 - 启动前端
cd frontend
npm run dev
```

### 访问地址
- 前端：http://localhost:5173
- 后端：http://localhost:5001

## 📁 项目结构

```
career-platform/
├── backend/                 # 后端服务
│   ├── index.js            # 主入口
│   ├── services/          # 服务层
│   │   └── resumeAnalysis.js  # 简历分析引擎
│   ├── uploads/           # 文件上传目录
│   ├── package.json
│   └── .env               # 环境变量配置
│
├── frontend/               # 前端应用
│   ├── src/
│   │   ├── components/    # 组件
│   │   ├── pages/         # 页面
│   │   ├── services/      # API 服务
│   │   ├── context/       # React Context
│   │   └── utils/         # 工具函数
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── start.sh              # 启动脚本
├── stop.sh               # 停止脚本
└── README.md
```

## 🔧 配置说明

### 后端环境变量（backend/.env）

```env
PORT=5001
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
```

## 🎯 使用流程

1. **注册/登录**：创建账号或登录已有账号
2. **上传简历**：上传 PDF 或 DOC/DOCX 格式的简历
3. **查看拆解**：进入简历拆解页面，查看自动分析结果
4. **选择目标职位**：从预设职位中选择目标岗位
5. **查看匹配分析**：获取职位匹配度分析和提升建议

## 🌟 特色亮点

### 智能亮点识别
系统会自动识别简历中的成就型语句，例如：
- "主导XXX项目，优化性能提升60%"
- "负责团队建设，带领10人完成大型项目交付"
- "获得年度优秀员工奖"

### 隐藏能力发现
基于你的兴趣爱好和时间投入，发现潜在能力：
- 咖啡品鉴 → 感官品鉴能力
- 游戏策略 → 策略思维能力
- 旅行规划 → 组织规划能力

### 无评分系统
我们不提供"分数"来评判简历，而是关注：
- 信息完整性
- 与目标职位的匹配度
- 个人优势的深度挖掘

## 📝 API 接口

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户

### 简历接口
- `POST /api/resumes/upload` - 上传简历
- `GET /api/resumes` - 获取简历列表
- `GET /api/resumes/:id` - 获取简历详情
- `GET /api/resumes/:id/breakdown` - 简历拆解分析
- `POST /api/resumes/:id/match` - 职位匹配分析
- `DELETE /api/resumes/:id` - 删除简历

### 自我总结接口
- `POST /api/summaries` - 创建自我总结
- `PUT /api/summaries/:id` - 更新自我总结
- `GET /api/summaries` - 获取自我总结列表

### 报告接口
- `POST /api/reports` - 生成分析报告
- `GET /api/reports` - 获取报告列表
- `GET /api/reports/:id` - 获取报告详情
- `GET /api/reports/:id/export` - 导出报告

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 👨‍💻 作者

[Your Name]

## 🙏 致谢

- 感谢所有开源项目的贡献者
- 感谢用户体验测试的参与者
