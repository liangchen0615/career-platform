const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// 注册
router.post('/register', async (req, res) => {
  try {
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
    
    // 检查用户是否已存在
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: '该邮箱已被注册，请使用其他邮箱' });
    }
    
    // 创建用户
    user = new User({ name, email, password });
    await user.save();
    
    // 生成token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
    
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({ message: '注册失败，请稍后重试' });
  }
});

// 登录
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // 参数验证
    if (!email || !password) {
      return res.status(400).json({ message: '请填写邮箱和密码' });
    }
    
    if (!email.includes('@') || !email.includes('.')) {
      return res.status(400).json({ message: '请输入有效的邮箱地址' });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ message: '密码至少需要6个字符' });
    }
    
    // 检查用户是否存在
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(400).json({ message: '该邮箱尚未注册，请先注册' });
    }
    
    // 验证密码
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: '密码错误，请重新输入' });
    }
    
    // 生成token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
    
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ message: '登录失败，请稍后重试' });
  }
});

// 获取当前用户
router.get('/me', auth, async (req, res) => {
  res.json({
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
  });
});

// 更新用户信息
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, avatar, updatedAt: Date.now() },
      { new: true }
    );
    
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;
