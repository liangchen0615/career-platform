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

// 热门赛道数据（模拟数据）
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

const analyze = async (resumeData, summaryData) => {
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

  // 1. 分析能力
  const abilities = analyzeAbilities(resumeData, summaryData);
  report.abilities = abilities;

  // 2. 计算综合评分
  const scores = Object.values(abilities);
  report.overallScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  // 3. 发现隐藏能力
  report.hiddenAbilities = findHiddenAbilities(summaryData);

  // 4. 分析优势和劣势
  const { strengths, weaknesses } = analyzeStrengthsWeaknesses(abilities, report.hiddenAbilities);
  report.strengths = strengths;
  report.weaknesses = weaknesses;

  // 5. 生成职业建议
  report.suggestions = generateSuggestions(resumeData, summaryData, abilities, report.hiddenAbilities);

  // 6. 匹配热门赛道
  report.hotTracks = matchHotTracks(abilities, resumeData.skills);

  return report;
};

const analyzeAbilities = (resumeData, summaryData) => {
  const abilities = {
    '专业技能': 0,
    '沟通能力': 0,
    '项目管理': 0,
    '创新能力': 0,
    '学习能力': 0,
    '执行力': 0,
  };

  // 从简历技能计算专业技能得分
  const resumeSkills = resumeData.skills || [];
  abilities['专业技能'] = Math.min(100, resumeSkills.length * 10 + 50);

  // 从工作经历计算项目管理得分
  const workExp = resumeData.workExperience || [];
  abilities['项目管理'] = Math.min(100, workExp.length * 15 + 40);

  // 从时间分配计算学习能力
  const studyTime = summaryData.timeDistribution?.study || 15;
  abilities['学习能力'] = Math.min(100, studyTime * 3 + 50);

  // 从爱好计算创新能力
  const hobbies = summaryData.hobbies || [];
  abilities['创新能力'] = Math.min(100, hobbies.length * 10 + 40);

  // 从业余成就计算执行力
  const achievements = summaryData.achievements || [];
  abilities['执行力'] = Math.min(100, achievements.length * 15 + 50);

  // 默认沟通能力
  abilities['沟通能力'] = 70 + Math.floor(Math.random() * 20);

  return abilities;
};

const findHiddenAbilities = (summaryData) => {
  const hiddenAbilities = [];
  const allText = [
    ...(summaryData.hobbies || []),
    ...(summaryData.insignificantSkills || []),
    ...(summaryData.achievements || []),
    summaryData.additionalNotes || '',
  ].join(' ');

  for (const rule of hiddenAbilityRules) {
    if (rule.keywords.some(keyword => allText.includes(keyword))) {
      hiddenAbilities.push({
        name: rule.ability,
        description: rule.description,
        tags: rule.tags,
      });
    }
  }

  // 添加基于时间投入的能力
  if ((summaryData.timeDistribution?.hobbies || 0) >= 15) {
    hiddenAbilities.push({
      name: '专注与坚持能力',
      description: '在兴趣爱好上投入大量时间，具备专注和坚持的品质',
      tags: ['专注', '坚持', '热爱'],
    });
  }

  return hiddenAbilities;
};

const analyzeStrengthsWeaknesses = (abilities, hiddenAbilities) => {
  const strengths = [];
  const weaknesses = [];

  // 找出优势能力
  Object.entries(abilities).forEach(([name, score]) => {
    if (score >= 80) {
      strengths.push(`优秀的${name}`);
    } else if (score >= 70) {
      strengths.push(`良好的${name}`);
    }
  });

  // 找出劣势能力
  Object.entries(abilities).forEach(([name, score]) => {
    if (score < 60) {
      weaknesses.push(`${name}有待提升`);
    }
  });

  // 添加隐藏能力作为优势
  hiddenAbilities.forEach(ability => {
    strengths.push(ability.name);
  });

  return { strengths, weaknesses };
};

const generateSuggestions = (resumeData, summaryData, abilities, hiddenAbilities) => {
  const suggestions = {
    deepen: { title: '深耕现有领域', items: [] },
    breakthrough: { title: '能力突破', items: [] },
    switch: { title: '赛道转换', items: [] },
  };

  // 深耕现有领域建议
  suggestions.deepen.items = [
    '基于现有技能，深入学习相关领域的前沿技术',
    '寻找导师或加入专业社群，拓宽行业视野',
    '参与行业会议和培训，保持持续学习',
    '在工作中主动承担更复杂的任务，积累经验',
  ];

  // 能力突破建议
  const weakAbilities = Object.entries(abilities).filter(([, score]) => score < 70).map(([name]) => name);
  suggestions.breakthrough.items = [
    `针对${weakAbilities[0] || '薄弱环节'}进行专项提升`,
    '将隐藏能力与现有工作结合，创造独特价值',
    '学习项目管理方法，提升工作效率',
    '培养系统化思维，提升解决复杂问题的能力',
  ];

  // 赛道转换建议
  suggestions.switch.items = [
    '分析跨界可能性，寻找能力迁移的机会',
    '了解目标行业的需求，进行针对性学习',
    '利用业余时间参与相关项目，积累经验',
    '建立行业人脉，了解行业动态',
  ];

  return suggestions;
};

const matchHotTracks = (abilities, resumeSkills) => {
  return hotTracks.map(track => {
    let matchScore = 50;
    
    // 根据能力匹配
    Object.entries(abilities).forEach(([name, score]) => {
      if (score >= 70) {
        matchScore += 5;
      }
    });
    
    // 根据技能匹配
    resumeSkills.forEach(skill => {
      if (track.skills.some(trackSkill => 
        skill.toLowerCase().includes(trackSkill.toLowerCase()) || 
        trackSkill.toLowerCase().includes(skill.toLowerCase())
      )) {
        matchScore += 10;
      }
    });
    
    return {
      ...track,
      matchScore: Math.min(100, matchScore),
    };
  }).sort((a, b) => b.matchScore - a.matchScore).slice(0, 5);
};

module.exports = { analyze };
