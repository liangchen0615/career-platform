const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

const parseResume = async (filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  
  try {
    let text = '';
    
    switch (ext) {
      case '.pdf':
        const pdfData = await fs.promises.readFile(filePath);
        const pdfResult = await pdfParse(pdfData);
        text = pdfResult.text;
        break;
        
      case '.doc':
      case '.docx':
        const docResult = await mammoth.extractRawText({ path: filePath });
        text = docResult.value;
        break;
        
      default:
        throw new Error('不支持的文件格式');
    }
    
    return parseTextToStructuredData(text);
  } catch (error) {
    console.error('解析文档失败:', error.message);
    throw new Error('文档解析失败');
  }
};

const parseTextToStructuredData = (text) => {
  const lines = text.split('\n').filter(line => line.trim());
  
  const data = {
    personalInfo: {},
    workExperience: [],
    projects: [],
    skills: [],
    education: {},
    rawText: text,
  };
  
  let currentSection = null;
  
  for (const line of lines) {
    const trimmedLine = line.trim();
    
    // 检测个人信息
    if (trimmedLine.includes('邮箱') || trimmedLine.includes('Email') || trimmedLine.includes('email')) {
      const emailMatch = trimmedLine.match(/[\w.-]+@[\w.-]+\.\w+/);
      if (emailMatch) data.personalInfo.email = emailMatch[0];
    }
    
    if (trimmedLine.includes('电话') || trimmedLine.includes('手机') || trimmedLine.includes('Phone')) {
      const phoneMatch = trimmedLine.match(/1[3-9]\d{9}/);
      if (phoneMatch) data.personalInfo.phone = phoneMatch[0];
    }
    
    // 检测技能
    if (trimmedLine.includes('技能') || trimmedLine.includes('Skills') || trimmedLine.includes('专业技能')) {
      currentSection = 'skills';
      continue;
    }
    
    // 检测工作经历
    if (trimmedLine.includes('工作经历') || trimmedLine.includes('Work Experience') || trimmedLine.includes('工作经验')) {
      currentSection = 'work';
      continue;
    }
    
    // 检测项目经验
    if (trimmedLine.includes('项目经验') || trimmedLine.includes('Projects') || trimmedLine.includes('项目')) {
      currentSection = 'projects';
      continue;
    }
    
    // 检测教育背景
    if (trimmedLine.includes('教育背景') || trimmedLine.includes('Education') || trimmedLine.includes('学历')) {
      currentSection = 'education';
      continue;
    }
    
    // 根据当前段落处理内容
    if (currentSection === 'skills' && !trimmedLine.includes('技能') && !trimmedLine.includes('Skills')) {
      const skills = trimmedLine.split(/[,，、]/).map(s => s.trim()).filter(s => s);
      data.skills.push(...skills);
    }
    
    if (currentSection === 'work' && !trimmedLine.includes('工作经历')) {
      data.workExperience.push(trimmedLine);
    }
    
    if (currentSection === 'projects' && !trimmedLine.includes('项目')) {
      data.projects.push(trimmedLine);
    }
  }
  
  // 从第一行提取姓名
  if (lines.length > 0) {
    const firstLine = lines[0].trim();
    if (firstLine && !firstLine.includes('简历') && !firstLine.includes('Resume')) {
      data.personalInfo.name = firstLine;
    }
  }
  
  return data;
};

module.exports = { parseResume };
