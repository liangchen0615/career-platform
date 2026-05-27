// 职位技能库
const jobSkillLibrary = {
  frontend: {
    name: '前端开发工程师',
    requiredSkills: ['javascript', 'react', 'vue', 'html', 'css'],
    preferredSkills: ['typescript', 'webpack', 'node.js', 'redux', 'vuex'],
    experienceKeywords: ['前端开发', 'web开发', 'UI开发', '组件开发']
  },
  backend: {
    name: '后端开发工程师',
    requiredSkills: ['node.js', 'java', 'python', 'mysql', 'mongodb'],
    preferredSkills: ['redis', 'docker', 'kubernetes', '微服务', 'api设计'],
    experienceKeywords: ['后端开发', 'API开发', '系统架构', '数据库']
  },
  fullstack: {
    name: '全栈开发工程师',
    requiredSkills: ['javascript', 'react', 'node.js', 'mysql'],
    preferredSkills: ['typescript', 'docker', 'redis', '微服务'],
    experienceKeywords: ['全栈开发', '前后端', '独立开发', '全链路']
  },
  product: {
    name: '产品经理',
    requiredSkills: ['产品设计', '需求分析', '项目管理', '数据分析'],
    preferredSkills: ['用户研究', '原型设计', '竞品分析', '敏捷开发'],
    experienceKeywords: ['产品经理', '产品设计', '需求管理', '产品规划']
  },
  design: {
    name: 'UI/UX设计师',
    requiredSkills: ['设计', 'sketch', 'figma', 'ps', '交互设计'],
    preferredSkills: ['用户研究', '设计系统', '组件库', '原型设计'],
    experienceKeywords: ['UI设计', 'UX设计', '界面设计', '视觉设计']
  }
};

// 技能分类映射
const skillCategories = {
  technical: ['javascript', 'react', 'vue', 'node.js', 'java', 'python', 'typescript', 'html', 'css', 'webpack', 'redux', 'vuex', 'mysql', 'mongodb', 'redis', 'docker'],
  soft: ['团队协作', '沟通能力', '项目管理', '问题解决', '学习能力', '创新能力'],
  tool: ['git', 'webpack', 'docker', 'kubernetes', 'figma', 'sketch']
};

// 解析姓名
function parseName(text) {
  const namePatterns = [
    /姓\s*名[\s：:]\s*([\u4e00-\u9fa5]{2,4})/,
    /([\u4e00-\u9fa5]{2,4})\s*男|女/,
    /([\u4e00-\u9fa5]{2,4})\s*\d{4}/,
    /^([\u4e00-\u9fa5]{2,4})/
  ];
  
  for (const pattern of namePatterns) {
    const match = text.match(pattern);
    if (match) return match[1];
  }
  return '未识别';
}

// 解析邮箱
function parseEmail(text) {
  const match = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  return match ? match[0] : '未填写';
}

// 解析电话
function parsePhone(text) {
  const match = text.match(/1[3-9]\d{9}/);
  return match ? match[0] : '未填写';
}

// 解析工作经历
function parseExperience(text) {
  const experiences = [];
  const patterns = [
    /(\d{4}[\./]\d{1,2}[\s\-至~到]\d{4}[\./]\d{1,2}|\d{4}[\./]\d{1,2}[\s\-至~到]至今)/g
  ];
  
  const dateMatches = text.match(patterns[0]) || [];
  
  for (let i = 0; i < dateMatches.length; i++) {
    const period = dateMatches[i];
    const startIndex = text.indexOf(period);
    const endIndex = i < dateMatches.length - 1 ? text.indexOf(dateMatches[i + 1]) : text.length;
    const content = text.substring(startIndex, endIndex);
    
    // 提取公司和职位
    const companyMatch = content.match(/[\u4e00-\u9fa5]{2,}(?:有限公司|科技|集团|股份|网络|软件)/);
    const positionMatch = content.match(/(工程师|经理|总监|专员|设计师|主管)/);
    
    experiences.push({
      period: period.trim(),
      company: companyMatch ? companyMatch[0] : '未知公司',
      position: positionMatch ? positionMatch[0] : '未知职位',
      highlights: extractHighlights(content)
    });
  }
  
  return experiences;
}

// 提取工作亮点
function extractHighlights(text) {
  const highlights = [];
  const keywords = ['负责', '主导', '参与', '完成', '优化', '提升', '开发', '设计', '搭建'];
  
  for (const keyword of keywords) {
    const regex = new RegExp(`${keyword}[^。！？;；]+[。！？;；]?`, 'g');
    const matches = text.match(regex);
    if (matches) {
      matches.forEach(match => {
        const cleanMatch = match.trim().replace(/[\n\r]/g, '');
        if (cleanMatch.length > 5 && !highlights.includes(cleanMatch)) {
          highlights.push(cleanMatch);
        }
      });
    }
  }
  
  return highlights.slice(0, 3);
}

// 提取技能
function extractSkills(text) {
  const allSkills = [];
  const skillKeywords = [
    'javascript', 'java', 'python', 'react', 'vue', 'vue.js', 'node', 'node.js',
    'typescript', 'html', 'css', 'webpack', 'git', 'mysql', 'mongodb', 'redis',
    'docker', 'kubernetes', 'react native', 'angular', 'sass', 'less', 'redux', 'vuex',
    '团队协作', '沟通能力', '项目管理', '问题解决', '学习能力', '创新能力',
    'figma', 'sketch', 'ps', 'photoshop', '产品设计', '需求分析', '数据分析'
  ];
  
  for (const keyword of skillKeywords) {
    const regex = new RegExp(keyword, 'gi');
    if (regex.test(text)) {
      const isStrength = text.toLowerCase().includes(keyword.toLowerCase()) && 
        (text.includes('熟练') || text.includes('精通') || text.includes('深入'));
      allSkills.push({
        name: keyword.charAt(0).toUpperCase() + keyword.slice(1),
        strength: isStrength,
        level: isStrength ? '熟练' : '了解'
      });
    }
  }
  
  // 分类技能
  return {
    technical: allSkills.filter(s => skillCategories.technical.includes(s.name.toLowerCase())),
    soft: allSkills.filter(s => skillCategories.soft.includes(s.name)),
    tool: allSkills.filter(s => skillCategories.tool.includes(s.name.toLowerCase()))
  };
}

// 简历拆解分析
function breakdownResume(parsedData) {
  if (!parsedData || !parsedData.text) {
    return {
      basicInfo: [],
      skills: [],
      experience: []
    };
  }
  
  const text = parsedData.text;
  
  // 提取基本信息
  const basicInfo = [
    { label: '姓名', value: parseName(text), complete: parseName(text) !== '未识别', suggestion: '建议在简历顶部清晰标注姓名' },
    { label: '邮箱', value: parseEmail(text), complete: parseEmail(text) !== '未填写', suggestion: '建议填写常用邮箱' },
    { label: '电话', value: parsePhone(text), complete: parsePhone(text) !== '未填写', suggestion: '建议填写有效联系电话' },
    { label: '学历', value: extractEducation(text), complete: extractEducation(text) !== '未识别', suggestion: '建议注明最高学历' },
    { label: '工作年限', value: extractWorkYears(text), complete: extractWorkYears(text) !== '未识别', suggestion: '建议注明工作年限' }
  ];
  
  // 提取技能
  const skills = extractSkills(text);
  const skillCategories = [
    { name: '技术技能', items: skills.technical },
    { name: '软技能', items: skills.soft },
    { name: '工具技能', items: skills.tool }
  ];
  
  // 提取工作经历
  const experience = parseExperience(text);
  
  return {
    basicInfo,
    skills: skillCategories,
    experience
  };
}

// 提取学历
function extractEducation(text) {
  const patterns = ['本科', '硕士', '博士', '大专', '高中'];
  for (const pattern of patterns) {
    if (text.includes(pattern)) return pattern;
  }
  return '未识别';
}

// 提取工作年限
function extractWorkYears(text) {
  const match = text.match(/(\d+)年(工作|经验)/);
  if (match) return `${match[1]}年`;
  return '未识别';
}

// 职位匹配分析
function matchJob(parsedData, targetJob) {
  if (!parsedData || !parsedData.text || !jobSkillLibrary[targetJob]) {
    return {
      matchScore: 0,
      skillMatch: 0,
      experienceMatch: 0,
      potential: 0,
      suggestions: []
    };
  }
  
  const job = jobSkillLibrary[targetJob];
  const text = parsedData.text.toLowerCase();
  
  // 技能匹配度
  let requiredMatch = 0;
  let preferredMatch = 0;
  
  for (const skill of job.requiredSkills) {
    if (text.includes(skill.toLowerCase())) requiredMatch++;
  }
  
  for (const skill of job.preferredSkills) {
    if (text.includes(skill.toLowerCase())) preferredMatch++;
  }
  
  const skillMatch = Math.round((requiredMatch / job.requiredSkills.length) * 60 + (preferredMatch / job.preferredSkills.length) * 40);
  
  // 经验匹配度
  let experienceMatch = 0;
  for (const keyword of job.experienceKeywords) {
    if (text.includes(keyword.toLowerCase())) experienceMatch++;
  }
  experienceMatch = Math.round((experienceMatch / job.experienceKeywords.length) * 100);
  
  // 潜力评估（基于技能丰富度）
  const totalSkills = requiredMatch + preferredMatch;
  const potential = Math.min(100, Math.round(totalSkills * 15));
  
  // 综合匹配度
  const matchScore = Math.round((skillMatch * 0.5 + experienceMatch * 0.3 + potential * 0.2));
  
  // 生成建议
  const suggestions = [];
  if (requiredMatch < job.requiredSkills.length) {
    suggestions.push(`建议补充${job.requiredSkills.filter(s => !text.includes(s.toLowerCase())).slice(0, 2).join('、')}等核心技能的经验描述`);
  }
  if (preferredMatch < job.preferredSkills.length) {
    suggestions.push(`可以学习${job.preferredSkills.filter(s => !text.includes(s.toLowerCase())).slice(0, 2).join('、')}等技能提升竞争力`);
  }
  if (experienceMatch < 60) {
    suggestions.push('建议突出与目标职位相关的工作经历和项目经验');
  }
  if (suggestions.length === 0) {
    suggestions.push('您的简历与目标职位高度匹配，建议投递！');
  }
  
  return {
    matchScore,
    skillMatch,
    experienceMatch,
    potential,
    suggestions
  };
}

module.exports = {
  breakdownResume,
  matchJob
};