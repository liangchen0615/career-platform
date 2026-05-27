const express = require('express');
const Summary = require('../models/Summary');
const auth = require('../middleware/auth');

const router = express.Router();

// 创建自我总结
router.post('/', auth, async (req, res) => {
  try {
    const { timeDistribution, hobbies, insignificantSkills, achievements, additionalNotes } = req.body;
    
    const summary = new Summary({
      userId: req.user._id,
      timeDistribution,
      hobbies,
      insignificantSkills,
      achievements,
      additionalNotes,
    });
    
    await summary.save();
    res.status(201).json(summary);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取用户自我总结列表
router.get('/', auth, async (req, res) => {
  try {
    const summaries = await Summary.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(summaries);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取自我总结详情
router.get('/:id', auth, async (req, res) => {
  try {
    const summary = await Summary.findOne({ _id: req.params.id, userId: req.user._id });
    if (!summary) {
      return res.status(404).json({ message: '自我总结不存在' });
    }
    res.json(summary);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 更新自我总结
router.put('/:id', auth, async (req, res) => {
  try {
    const { timeDistribution, hobbies, insignificantSkills, achievements, additionalNotes } = req.body;
    
    const summary = await Summary.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      {
        timeDistribution,
        hobbies,
        insignificantSkills,
        achievements,
        additionalNotes,
        updatedAt: Date.now(),
      },
      { new: true }
    );
    
    if (!summary) {
      return res.status(404).json({ message: '自我总结不存在' });
    }
    
    res.json(summary);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;
