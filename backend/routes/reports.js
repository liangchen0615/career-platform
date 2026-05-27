const express = require('express');
const Report = require('../models/Report');
const Resume = require('../models/Resume');
const Summary = require('../models/Summary');
const auth = require('../middleware/auth');
const { analyze } = require('../services/analysisEngine');

const router = express.Router();

// 创建分析报告
router.post('/', auth, async (req, res) => {
  try {
    const { resumeId, summaryId } = req.body;
    
    // 验证简历和总结属于当前用户
    const resume = await Resume.findOne({ _id: resumeId, userId: req.user._id });
    if (!resume) {
      return res.status(404).json({ message: '简历不存在' });
    }
    
    const summary = await Summary.findOne({ _id: summaryId, userId: req.user._id });
    if (!summary) {
      return res.status(404).json({ message: '自我总结不存在' });
    }
    
    // 创建报告记录
    const report = new Report({
      userId: req.user._id,
      resumeId,
      summaryId,
      status: 'analyzing',
    });
    
    await report.save();
    
    // 执行分析
    try {
      const analysisResult = await analyze(resume.parsedData || {}, summary.toObject());
      
      report.status = 'completed';
      report.overallScore = analysisResult.overallScore;
      report.abilities = analysisResult.abilities;
      report.strengths = analysisResult.strengths;
      report.weaknesses = analysisResult.weaknesses;
      report.hiddenAbilities = analysisResult.hiddenAbilities;
      report.suggestions = analysisResult.suggestions;
      report.hotTracks = analysisResult.hotTracks;
    } catch (error) {
      report.status = 'failed';
      console.error('分析失败:', error);
    }
    
    await report.save();
    
    res.json({
      id: report._id,
      status: report.status,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取用户报告列表
router.get('/', auth, async (req, res) => {
  try {
    const reports = await Report.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取报告详情
router.get('/:id', auth, async (req, res) => {
  try {
    const report = await Report.findOne({ _id: req.params.id, userId: req.user._id });
    if (!report) {
      return res.status(404).json({ message: '报告不存在' });
    }
    res.json(report);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取分析进度
router.get('/:id/progress', auth, async (req, res) => {
  try {
    const report = await Report.findOne({ _id: req.params.id, userId: req.user._id });
    if (!report) {
      return res.status(404).json({ message: '报告不存在' });
    }
    
    let progress = 0;
    if (report.status === 'analyzing') {
      progress = 50;
    } else if (report.status === 'completed') {
      progress = 100;
    } else if (report.status === 'failed') {
      progress = -1;
    }
    
    res.json({ progress, status: report.status });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 导出PDF（模拟）
router.get('/:id/export', auth, async (req, res) => {
  try {
    const report = await Report.findOne({ _id: req.params.id, userId: req.user._id });
    if (!report) {
      return res.status(404).json({ message: '报告不存在' });
    }
    
    // 生成简单的PDF内容（实际项目中应使用专业的PDF库）
    const pdfContent = `职业分析报告
报告编号: ${report._id.slice(-6).toUpperCase()}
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
    res.setHeader('Content-Disposition', `attachment; filename=report_${report._id.slice(-6)}.pdf`);
    res.send(Buffer.from(pdfContent));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;
