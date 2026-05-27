const express = require('express');
const auth = require('../middleware/auth');

const router = express.Router();

// 热门赛道数据
const hotTracks = [
  { name: 'AI/机器学习', description: '人工智能与机器学习工程师', growth: 78 },
  { name: '数据分析', description: '数据分析师、商业分析师', growth: 65 },
  { name: '全栈开发', description: '前后端全栈工程师', growth: 52 },
  { name: '跨境电商', description: '跨境电商运营', growth: 58 },
  { name: '内容创作', description: '自媒体、短视频创作', growth: 62 },
  { name: 'UI/UX设计', description: '用户界面与体验设计师', growth: 38 },
  { name: '产品经理', description: '互联网产品经理', growth: 45 },
  { name: '健康管理', description: '健康管理师、营养师', growth: 42 },
];

// 获取热门赛道
router.get('/hot-tracks', auth, (req, res) => {
  res.json(hotTracks);
});

// 获取行业分析
router.get('/industry-analysis', auth, (req, res) => {
  const analysis = {
    tech: {
      name: '科技行业',
      trend: 'up',
      description: '人工智能、大数据、云计算持续火热',
      opportunities: ['AI应用开发', '数据安全', '云原生架构'],
    },
    ecommerce: {
      name: '电商行业',
      trend: 'up',
      description: '跨境电商和直播电商增长迅速',
      opportunities: ['跨境运营', '直播带货', '私域运营'],
    },
    content: {
      name: '内容行业',
      trend: 'up',
      description: '短视频和知识付费成为新风口',
      opportunities: ['短视频创作', '知识付费', '自媒体运营'],
    },
    health: {
      name: '健康行业',
      trend: 'up',
      description: '大健康概念深入人心',
      opportunities: ['健康管理', '运动健身', '营养咨询'],
    },
  };
  
  res.json(analysis);
});

module.exports = router;
