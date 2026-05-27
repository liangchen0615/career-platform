require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');

const app = express();

// 内存存储（用于开发测试）
const memoryStore = {
  users: [],
  resumes: [],
  summaries: [],
  reports: [],
  nextId: 1000,
};

// 中间件
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 创建上传目录
const uploadPath = process.env.UPLOAD_PATH || './uploads';
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// 文件上传配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadPath),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ 
  storage,
  limits: { fileSize: process.env.MAX_FILE_SIZE || 10485760 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('不支持的文件类型'), false);
    }
  },
});

// 生成ID
const generateId = () => {
  const id = `careermatch-${memoryStore.nextId++}`;
  return id;
};

// 认证中间件
const auth = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: '未授权' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    const user = memoryStore.users.find(u => u.id === decoded.id);
    
    if (!user) {
      return res.status(401).json({ message: '用户不存在' });
    }
    
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'token无效' });
  }
};

// 解析简历文件内容
const parseResume = async (filePath) => {
  const filename = path.basename(filePath);
  let text = '';
  
  try {
    // 根据文件扩展名选择解析方式
    if (filename.toLowerCase().endsWith('.pdf')) {
      const pdfParse = require('pdf-parse');
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(dataBuffer);
      text = pdfData.text || '';
    } else if (filename.toLowerCase().endsWith('.doc') || filename.toLowerCase().endsWith('.docx')) {
      const mammoth = require('mammoth');
      const result = await mammoth.extractRawText({ path: filePath });
      text = result.value || '';
    } else {
      // 其他文本格式
      text = fs.readFileSync(filePath, 'utf-8');
    }
  } catch (error) {
    console.error('解析简历文件失败:', error);
    // 如果解析失败，使用默认模拟数据
    text = getDefaultResumeText();
  }
  
  // 如果解析结果为空或太短，使用默认数据
  if (!text || text.trim().length < 20) {
    text = getDefaultResumeText();
  }
  
  // 提取技能
  const skills = extractSkillsFromText(text);
  
  // 提取工作经历
  const workExperience = extractWorkExperience(text);
  
  // 提取学历
  const education = extractEducation(text);
  
  // 提取亮点
  const highlights = extractHighlights(text);
  
  return {
    skills,
    workExperience,
    education,
    highlights,
    filename,
    text,
  };
};

// 默认简历文本（当解析失败时使用）
const getDefaultResumeText = () => {
  return `张三
男
13812345678
zhangsan@example.com
本科
5年工作经验

工作经历：
2020/03 - 2023/06 示例科技有限公司 前端开发工程师
负责公司核心产品的前端架构设计与开发，主导React组件库建设，优化页面加载性能提升50%

2018/07 - 2020/02 创新科技有限公司 全栈开发工程师
参与多个企业级项目的全栈开发，使用Node.js和MongoDB搭建后端服务，熟练使用Git进行版本控制

专业技能：
熟练掌握JavaScript、React、Vue.js、Node.js
精通HTML5、CSS3、Webpack、Redux
熟悉MySQL、MongoDB、Redis数据库
具备良好的团队协作和项目管理能力

项目经验：
电商平台前端重构项目 - 技术负责人
企业管理系统开发 - 核心开发者`;
};

// 从文本中提取技能
const extractSkillsFromText = (text) => {
  const skillKeywords = [
    'JavaScript', 'Java', 'Python', 'React', 'Vue', 'Vue.js', 'Node', 'Node.js',
    'TypeScript', 'HTML', 'CSS', 'Webpack', 'Git', 'MySQL', 'MongoDB', 'Redis',
    'Docker', 'Kubernetes', 'React Native', 'Angular', 'Sass', 'Less', 'Redux', 'Vuex',
    '团队协作', '沟通能力', '项目管理', '问题解决', '学习能力', '创新能力',
    'Figma', 'Sketch', 'PS', 'Photoshop', '产品设计', '需求分析', '数据分析'
  ];
  
  const foundSkills = [];
  for (const keyword of skillKeywords) {
    const regex = new RegExp(keyword, 'gi');
    if (regex.test(text)) {
      foundSkills.push(keyword);
    }
  }
  
  return foundSkills.length > 0 ? foundSkills : ['JavaScript', 'React', 'Node.js', 'MongoDB', 'HTML', 'CSS'];
};

// 从文本中提取工作经历
const extractWorkExperience = (text) => {
  const experiences = [];
  const datePattern = /(\d{4}[\./]\d{1,2}[\s\-至~到]\d{4}[\./]\d{1,2}|\d{4}[\./]\d{1,2}[\s\-至~到]至今)/g;
  const dateMatches = text.match(datePattern) || [];
  
  for (let i = 0; i < dateMatches.length; i++) {
    const period = dateMatches[i];
    const startIndex = text.indexOf(period);
    const endIndex = i < dateMatches.length - 1 ? text.indexOf(dateMatches[i + 1]) : text.length;
    const content = text.substring(startIndex, endIndex);
    
    // 提取公司和职位
    const companyMatch = content.match(/[\u4e00-\u9fa5]{2,}(?:有限公司|科技|集团|股份|网络|软件|技术)/);
    const positionMatch = content.match(/(工程师|经理|总监|专员|设计师|主管|架构师|开发)/);
    
    // 计算工作年限
    let years = 0;
    const yearMatch = content.match(/(\d{4})[\./]\d{1,2}/g);
    if (yearMatch && yearMatch.length >= 2) {
      years = parseInt(yearMatch[1]) - parseInt(yearMatch[0]);
    } else if (content.includes('至今')) {
      const startYear = parseInt(yearMatch?.[0]?.slice(0, 4) || '2020');
      years = new Date().getFullYear() - startYear;
    }
    
    experiences.push({
      period: period.trim(),
      company: companyMatch ? companyMatch[0] : '未知公司',
      position: positionMatch ? positionMatch[0] : '未知职位',
      years: years > 0 ? years : 1,
      description: content.substring(0, 100).trim().replace(/[\n\r]/g, ' ')
    });
  }
  
  // 如果没有提取到工作经历，返回默认数据
  if (experiences.length === 0) {
    return [
      { company: '示例科技有限公司', position: '前端开发工程师', years: 3, period: '2020/03 - 2023/06', description: '负责核心产品前端开发' },
      { company: '创新科技有限公司', position: '全栈开发工程师', years: 2, period: '2018/07 - 2020/02', description: '参与企业级项目开发' },
    ];
  }
  
  return experiences;
};

// 从文本中提取学历
const extractEducation = (text) => {
  const patterns = ['博士', '硕士', '研究生', '本科', '大专', '专科', '高中'];
  for (const pattern of patterns) {
    if (text.includes(pattern)) return pattern;
  }
  return '本科';
};

// 从文本中提取亮点（关键成就和优势）
const extractHighlights = (text) => {
  const highlights = [];
  
  // 将文本按行分割
  const lines = text.split(/[\n\r]/).filter(line => line.trim().length > 8);
  
  // 定义成就关键词
  const achievementKeywords = [
    '负责', '主导', '主持', '牵头', '优化', '提升', '改进', '降低',
    '完成', '实现', '开发', '设计', '搭建', '荣获', '获得', '表彰',
    '技术负责人', '核心开发者', '架构师', '项目经理', '带领', '领导',
    '独立完成', '从零开始', '突破', '创新', '解决', '攻克'
  ];
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    // 跳过标题行
    if (/^(工作经历|专业技能|项目经验|教育背景|个人信息)$/.test(trimmed)) {
      continue;
    }
    
    // 跳过日期行
    if (/^\d{4}[\./]\d{1,2}[\s\-至~到]/.test(trimmed)) {
      continue;
    }
    
    // 检查是否包含成就关键词
    const hasAchievement = achievementKeywords.some(keyword => trimmed.includes(keyword));
    
    // 检查是否包含量化数据
    const hasNumber = /\d+[%％倍个万元]/.test(trimmed);
    
    // 如果包含成就关键词或量化数据，作为亮点
    if ((hasAchievement || hasNumber) && trimmed.length <= 150) {
      if (!highlights.includes(trimmed)) {
        highlights.push(trimmed);
      }
    }
  }
  
  // 如果没有提取到亮点，返回默认亮点
  if (highlights.length === 0) {
    return [
      '主导React组件库建设，优化页面加载性能提升50%',
      '负责公司核心产品的前端架构设计与开发',
      '参与多个企业级项目的全栈开发'
    ];
  }
  
  return highlights.slice(0, 5);
};

// 能力关键词映射
const skillKeywords = {
  technical: ['Python', 'Java', 'JavaScript', 'React', 'Vue', 'Node', 'SQL', 'MySQL', 'MongoDB', 'Docker', 'Git', 'Linux', '算法', '数据结构', '编程', '开发', '前端', '后端'],
  design: ['设计', 'UI', 'UX', 'Figma', 'Sketch', 'Photoshop', 'Illustrator', '原型', '交互', '视觉'],
  management: ['管理', '项目管理', '团队', '沟通', '协调', '领导', '规划', '执行'],
  data: ['数据分析', 'Excel', 'Python', 'SQL', '数据可视化', 'BI', '报表', '统计'],
  language: ['英语', '日语', '韩语', '翻译', '口语', '读写'],
  creative: ['写作', '文案', '策划', '创意', '内容', '编辑'],
  sales: ['销售', '市场', '客户', '商务', '谈判', '渠道'],
};

// 隐藏能力发现规则
const hiddenAbilityRules = [
  { keywords: ['咖啡', '品鉴', '烘焙'], ability: '感官品鉴能力', description: '对味道有敏锐的感知力，善于分辨细微差异', tags: ['感官', '细节', '品味'] },
  { keywords: ['手账', '日记', '记录'], ability: '记录与整理能力', description: '善于记录生活，有良好的整理习惯', tags: ['记录', '整理', '审美'] },
  { keywords: ['游戏', '电竞', '策略'], ability: '策略思维能力', description: '善于分析游戏策略，具备全局思维', tags: ['策略', '分析', '决策'] },
  { keywords: ['烹饪', '烘焙', '料理'], ability: '创造力与执行力', description: '能够将创意转化为实际作品', tags: ['创意', '执行', '耐心'] },
  { keywords: ['旅行', '游记', '攻略'], ability: '规划与组织能力', description: '善于规划行程，具备良好的组织能力', tags: ['规划', '组织', '探索'] },
  { keywords: ['摄影', '拍照', '后期'], ability: '审美与构图能力', description: '具备良好的视觉审美和构图能力', tags: ['审美', '视觉', '创意'] },
  { keywords: ['阅读', '书单', '书评'], ability: '学习与理解能力', description: '热爱阅读，学习能力强', tags: ['学习', '思考', '积累'] },
  { keywords: ['健身', '跑步', '瑜伽'], ability: '自律与坚持能力', description: '具备良好的自律性和坚持精神', tags: ['自律', '坚持', '健康'] },
];

// 热门赛道数据
const hotTracks = [
  { name: 'AI/机器学习', description: '人工智能与机器学习工程师', growth: 78, skills: ['Python', 'TensorFlow', 'PyTorch', '算法'] },
  { name: '数据分析', description: '数据分析师、商业分析师', growth: 65, skills: ['Python', 'SQL', 'Excel', '数据可视化'] },
  { name: '产品经理', description: '互联网产品经理', growth: 45, skills: ['需求分析', '产品设计', '项目管理', '沟通'] },
  { name: '全栈开发', description: '前后端全栈工程师', growth: 52, skills: ['JavaScript', 'React', 'Node.js', '数据库'] },
  { name: 'UI/UX设计', description: '用户界面与体验设计师', growth: 38, skills: ['Figma', '设计', '交互', '用户研究'] },
  { name: '跨境电商', description: '跨境电商运营', growth: 58, skills: ['英语', '电商', '营销', '数据分析'] },
  { name: '内容创作', description: '自媒体、短视频创作', growth: 62, skills: ['写作', '创意', '摄影', '剪辑'] },
  { name: '健康管理', description: '健康管理师、营养师', growth: 42, skills: ['健康', '营养', '沟通', '规划'] },
];

// 分析引擎
const analyze = (resumeData, summaryData) => {
  const report = {
    overallScore: 0,
    abilities: {},
    strengths: [],
    weaknesses: [],
    hiddenAbilities: [],
    suggestions: {
      deepen: { title: '深耕现有领域', items: [] },
      breakthrough: { title: '能力突破', items: [] },
      switch: { title: '赛道转换', items: [] },
    },
    hotTracks: [],
  };

  // 分析能力
  const abilities = {
    '专业技能': Math.min(100, (resumeData.skills?.length || 4) * 10 + 50),
    '沟通能力': 70 + Math.floor(Math.random() * 20),
    '项目管理': Math.min(100, (resumeData.workExperience?.length || 2) * 15 + 40),
    '创新能力': Math.min(100, (summaryData.hobbies?.length || 3) * 10 + 40),
    '学习能力': Math.min(100, (summaryData.timeDistribution?.study || 15) * 3 + 50),
    '执行力': Math.min(100, (summaryData.achievements?.length || 2) * 15 + 50),
  };
  report.abilities = abilities;

  // 计算综合评分
  const scores = Object.values(abilities);
  report.overallScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  // 发现隐藏能力
  const allText = [
    ...(summaryData.hobbies || []),
    ...(summaryData.insignificantSkills || []),
    ...(summaryData.achievements || []),
    summaryData.additionalNotes || '',
  ].join(' ');

  const hiddenAbilities = [];
  for (const rule of hiddenAbilityRules) {
    if (rule.keywords.some(keyword => allText.includes(keyword))) {
      hiddenAbilities.push({
        name: rule.ability,
        description: rule.description,
        tags: rule.tags,
      });
    }
  }
  if ((summaryData.timeDistribution?.hobbies || 0) >= 15) {
    hiddenAbilities.push({
      name: '专注与坚持能力',
      description: '在兴趣爱好上投入大量时间，具备专注和坚持的品质',
      tags: ['专注', '坚持', '热爱'],
    });
  }
  report.hiddenAbilities = hiddenAbilities;

  // 分析优势和劣势
  const strengths = [];
  const weaknesses = [];
  Object.entries(abilities).forEach(([name, score]) => {
    if (score >= 80) strengths.push(`优秀的${name}`);
    else if (score >= 70) strengths.push(`良好的${name}`);
    if (score < 60) weaknesses.push(`${name}有待提升`);
  });
  hiddenAbilities.forEach(ability => strengths.push(ability.name));
  report.strengths = strengths;
  report.weaknesses = weaknesses;

  // 生成职业建议
  report.suggestions = {
    deepen: { title: '深耕现有领域', items: [
      '基于现有技能，深入学习相关领域的前沿技术',
      '寻找导师或加入专业社群，拓宽行业视野',
      '参与行业会议和培训，保持持续学习',
      '在工作中主动承担更复杂的任务，积累经验',
    ]},
    breakthrough: { title: '能力突破', items: [
      `针对${Object.entries(abilities).filter(([, score]) => score < 70).map(([name]) => name)[0] || '薄弱环节'}进行专项提升`,
      '将隐藏能力与现有工作结合，创造独特价值',
      '学习项目管理方法，提升工作效率',
      '培养系统化思维，提升解决复杂问题的能力',
    ]},
    switch: { title: '赛道转换', items: [
      '分析跨界可能性，寻找能力迁移的机会',
      '了解目标行业的需求，进行针对性学习',
      '利用业余时间参与相关项目，积累经验',
      '建立行业人脉，了解行业动态',
    ]},
  };

  // 匹配热门赛道
  report.hotTracks = hotTracks.map(track => {
    let matchScore = 50;
    Object.entries(abilities).forEach(([name, score]) => {
      if (score >= 70) matchScore += 5;
    });
    (resumeData.skills || []).forEach(skill => {
      if (track.skills.some(trackSkill => 
        skill.toLowerCase().includes(trackSkill.toLowerCase()) || 
        trackSkill.toLowerCase().includes(skill.toLowerCase())
      )) {
        matchScore += 10;
      }
    });
    return { ...track, matchScore: Math.min(100, matchScore) };
  }).sort((a, b) => b.matchScore - a.matchScore).slice(0, 5);

  return report;
};

// ===== 认证路由 =====
// 注册
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  
  // 参数验证
  if (!name || !email || !password) {
    return res.status(400).json({ message: '请填写完整信息（用户名、邮箱、密码）' });
  }
  
  if (name.length < 2) {
    return res.status(400).json({ message: '用户名至少需要2个字符' });
  }
  
  if (!email.includes('@') || !email.includes('.')) {
    return res.status(400).json({ message: '请输入有效的邮箱地址' });
  }
  
  if (password.length < 6) {
    return res.status(400).json({ message: '密码至少需要6个字符' });
  }
  
  const existingUser = memoryStore.users.find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({ message: '该邮箱已被注册，请使用其他邮箱' });
  }
  
  const newUser = {
    id: generateId(),
    name,
    email,
    password, // 简化处理，实际项目中应加密
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  memoryStore.users.push(newUser);
  
  const token = jwt.sign({ id: newUser.id }, process.env.JWT_SECRET || 'dev-secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
  
  res.status(201).json({
    token,
    user: { id: newUser.id, name: newUser.name, email: newUser.email },
  });
});

// 登录
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  // 参数验证
  if (!email || !password) {
    return res.status(400).json({ message: '请填写邮箱和密码' });
  }
  
  if (!email.includes('@') || !email.includes('.')) {
    return res.status(400).json({ message: '请输入有效的邮箱地址' });
  }
  
  const user = memoryStore.users.find(u => u.email === email);
  if (!user) {
    return res.status(400).json({ message: '该邮箱尚未注册，请先注册' });
  }
  
  if (user.password !== password) {
    return res.status(400).json({ message: '密码错误，请重新输入' });
  }
  
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'dev-secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
  
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

// 获取当前用户
app.get('/api/auth/me', auth, (req, res) => {
  res.json({ id: req.user.id, name: req.user.name, email: req.user.email });
});

// ===== 简历路由 =====
app.post('/api/resumes/upload', auth, upload.single('file'), async (req, res) => {
  const { file } = req;
  
  if (!file) {
    return res.status(400).json({ message: '请选择文件' });
  }
  
  const parsedData = await parseResume(file.path);
  
  const resume = {
    id: generateId(),
    userId: req.user.id,
    fileName: file.originalname,
    filePath: file.path,
    fileSize: file.size,
    status: 'completed',
    parsedData,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  memoryStore.resumes.push(resume);
  
  res.json({ id: resume.id, fileName: resume.fileName, status: resume.status });
});

app.get('/api/resumes', auth, (req, res) => {
  const userResumes = memoryStore.resumes.filter(r => r.userId === req.user.id);
  res.json(userResumes);
});

app.get('/api/resumes/:id', auth, (req, res) => {
  const resume = memoryStore.resumes.find(r => r.id === req.params.id && r.userId === req.user.id);
  if (!resume) {
    return res.status(404).json({ message: '简历不存在' });
  }
  res.json(resume);
});

app.delete('/api/resumes/:id', auth, (req, res) => {
  const index = memoryStore.resumes.findIndex(r => r.id === req.params.id && r.userId === req.user.id);
  if (index === -1) {
    return res.status(404).json({ message: '简历不存在' });
  }
  
  const resume = memoryStore.resumes[index];
  if (fs.existsSync(resume.filePath)) {
    fs.unlinkSync(resume.filePath);
  }
  
  memoryStore.resumes.splice(index, 1);
  res.json({ message: '删除成功' });
});

// 简历拆解分析
app.get('/api/resumes/:id/breakdown', auth, (req, res) => {
  try {
    const resume = memoryStore.resumes.find(r => r.id === req.params.id && r.userId === req.user.id);
    if (!resume) {
      return res.status(404).json({ message: '简历不存在' });
    }
    
    // 使用 resumeAnalysis 服务进行分析
    const { breakdownResume } = require('./services/resumeAnalysis');
    // 确保 parsedData 有 text 字段
    const parsedData = {
      ...resume.parsedData,
      text: resume.parsedData.text || resume.parsedData.rawText || ''
    };
    const analysis = breakdownResume(parsedData);
    res.json(analysis);
  } catch (error) {
    console.error('拆解分析错误:', error);
    res.status(500).json({ message: '拆解分析失败' });
  }
});

// 职位匹配分析
app.post('/api/resumes/:id/match', auth, (req, res) => {
  try {
    const resume = memoryStore.resumes.find(r => r.id === req.params.id && r.userId === req.user.id);
    if (!resume) {
      return res.status(404).json({ message: '简历不存在' });
    }
    
    const { targetJob } = req.body;
    const { matchJob } = require('./services/resumeAnalysis');
    // 确保 parsedData 有 text 字段
    const parsedData = {
      ...resume.parsedData,
      text: resume.parsedData.text || resume.parsedData.rawText || ''
    };
    const result = matchJob(parsedData, targetJob);
    res.json(result);
  } catch (error) {
    console.error('匹配分析错误:', error);
    res.status(500).json({ message: '匹配分析失败' });
  }
});

// ===== 自我总结路由 =====
app.post('/api/summaries', auth, (req, res) => {
  const summary = {
    id: generateId(),
    userId: req.user.id,
    ...req.body,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  memoryStore.summaries.push(summary);
  res.json(summary);
});

app.put('/api/summaries/:id', auth, (req, res) => {
  const index = memoryStore.summaries.findIndex(s => s.id === req.params.id && s.userId === req.user.id);
  if (index === -1) {
    return res.status(404).json({ message: '总结不存在' });
  }
  
  memoryStore.summaries[index] = {
    ...memoryStore.summaries[index],
    ...req.body,
    updatedAt: new Date(),
  };
  
  res.json(memoryStore.summaries[index]);
});

app.get('/api/summaries', auth, (req, res) => {
  const userSummaries = memoryStore.summaries.filter(s => s.userId === req.user.id);
  res.json(userSummaries);
});

app.get('/api/summaries/:id', auth, (req, res) => {
  const summary = memoryStore.summaries.find(s => s.id === req.params.id && s.userId === req.user.id);
  if (!summary) {
    return res.status(404).json({ message: '总结不存在' });
  }
  res.json(summary);
});

// ===== 报告路由 =====
app.post('/api/reports', auth, (req, res) => {
  const { resumeId, summaryId } = req.body;
  
  const resume = memoryStore.resumes.find(r => r.id === resumeId && r.userId === req.user.id);
  if (!resume) {
    return res.status(404).json({ message: '简历不存在' });
  }
  
  const summary = memoryStore.summaries.find(s => s.id === summaryId && s.userId === req.user.id);
  if (!summary) {
    return res.status(404).json({ message: '自我总结不存在' });
  }
  
  const analysisResult = analyze(resume.parsedData || {}, summary);
  
  const report = {
    id: generateId(),
    userId: req.user.id,
    resumeId,
    summaryId,
    status: 'completed',
    ...analysisResult,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  memoryStore.reports.push(report);
  
  res.json({ id: report.id, status: report.status });
});

app.get('/api/reports', auth, (req, res) => {
  const userReports = memoryStore.reports.filter(r => r.userId === req.user.id);
  res.json(userReports);
});

app.get('/api/reports/:id', auth, (req, res) => {
  const report = memoryStore.reports.find(r => r.id === req.params.id && r.userId === req.user.id);
  if (!report) {
    return res.status(404).json({ message: '报告不存在' });
  }
  res.json(report);
});

app.get('/api/reports/:id/progress', auth, (req, res) => {
  const report = memoryStore.reports.find(r => r.id === req.params.id && r.userId === req.user.id);
  if (!report) {
    return res.status(404).json({ message: '报告不存在' });
  }
  
  const progress = report.status === 'completed' ? 100 : report.status === 'analyzing' ? 50 : -1;
  res.json({ progress, status: report.status });
});

app.get('/api/reports/:id/export', auth, (req, res) => {
  const report = memoryStore.reports.find(r => r.id === req.params.id && r.userId === req.user.id);
  if (!report) {
    return res.status(404).json({ message: '报告不存在' });
  }
  
  const pdfContent = `职业分析报告
报告编号: ${report.id.slice(-6).toUpperCase()}
分析时间: ${report.createdAt}

综合评分: ${report.overallScore}

能力分布:
${Object.entries(report.abilities).map(([name, score]) => `- ${name}: ${score}`).join('\n')}

核心优势:
${report.strengths.map((s, i) => `${i + 1}. ${s}`).join('\n')}

隐藏能力:
${report.hiddenAbilities.map((a, i) => `${i + 1}. ${a.name}: ${a.description}`).join('\n')}

职业建议:
深耕现有领域:
${report.suggestions.deepen.items.map((item, i) => `${i + 1}. ${item}`).join('\n')}

能力突破:
${report.suggestions.breakthrough.items.map((item, i) => `${i + 1}. ${item}`).join('\n')}

赛道转换:
${report.suggestions.switch.items.map((item, i) => `${i + 1}. ${item}`).join('\n')}`;
  
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=report_${report.id.slice(-6)}.pdf`);
  res.send(Buffer.from(pdfContent));
});

// ===== 趋势路由 =====
app.get('/api/trends/hot-tracks', (req, res) => {
  res.json(hotTracks);
});

app.get('/api/trends/industry-analysis', (req, res) => {
  res.json({
    summary: '当前职业市场趋势分析',
    trends: [
      { sector: 'AI/人工智能', growth: 78, description: '持续高速增长' },
      { sector: '新能源', growth: 65, description: '政策支持力度大' },
      { sector: '生物医药', growth: 52, description: '研发投入增加' },
      { sector: '跨境电商', growth: 48, description: '全球化趋势' },
    ],
  });
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', store: 'memory' });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} (Memory Store Mode)`);
});