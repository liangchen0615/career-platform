const express = require('express');
const fs = require('fs');
const Resume = require('../models/Resume');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const { parseResume } = require('../services/parserService');
const { breakdownResume, matchJob } = require('../services/resumeAnalysis');

const router = express.Router();

// 上传简历
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    const { file } = req;
    
    if (!file) {
      return res.status(400).json({ message: '请选择文件' });
    }
    
    // 创建简历记录
    const resume = new Resume({
      userId: req.user._id,
      fileName: file.originalname,
      filePath: file.path,
      fileSize: file.size,
      status: 'analyzing',
    });
    
    await resume.save();
    
    // 解析简历
    try {
      const parsedData = await parseResume(file.path);
      resume.parsedData = parsedData;
      resume.status = 'completed';
    } catch (error) {
      resume.status = 'failed';
    }
    
    await resume.save();
    
    res.json({
      id: resume._id,
      fileName: resume.fileName,
      status: resume.status,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message || '服务器错误' });
  }
});

// 获取用户简历列表
router.get('/', auth, async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(resumes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取简历详情
router.get('/:id', auth, async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) {
      return res.status(404).json({ message: '简历不存在' });
    }
    res.json(resume);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 删除简历
router.delete('/:id', auth, async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) {
      return res.status(404).json({ message: '简历不存在' });
    }
    
    // 删除文件
    if (fs.existsSync(resume.filePath)) {
      fs.unlinkSync(resume.filePath);
    }
    
    await Resume.findByIdAndDelete(req.params.id);
    res.json({ message: '删除成功' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 简历拆解分析
router.get('/:id/breakdown', auth, async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) {
      return res.status(404).json({ message: '简历不存在' });
    }
    
    const analysis = breakdownResume(resume.parsedData);
    res.json(analysis);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 职位匹配分析
router.post('/:id/match', auth, async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) {
      return res.status(404).json({ message: '简历不存在' });
    }
    
    const { targetJob } = req.body;
    const result = matchJob(resume.parsedData, targetJob);
    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;
