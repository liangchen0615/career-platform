// 格式化日期
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

// 格式化文件大小
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// 生成随机ID
export const generateId = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

// 防抖函数
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// 节流函数
export const throttle = (func, limit) => {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

// 验证邮箱格式
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// 验证手机号格式
export const validatePhone = (phone) => {
  const re = /^1[3-9]\d{9}$/;
  return re.test(phone);
};

// 计算能力评分等级
export const getAbilityLevel = (score) => {
  if (score >= 90) return { level: 'S', color: 'text-purple-600', bg: 'bg-purple-100' };
  if (score >= 80) return { level: 'A', color: 'text-blue-600', bg: 'bg-blue-100' };
  if (score >= 70) return { level: 'B', color: 'text-green-600', bg: 'bg-green-100' };
  if (score >= 60) return { level: 'C', color: 'text-yellow-600', bg: 'bg-yellow-100' };
  return { level: 'D', color: 'text-red-600', bg: 'bg-red-100' };
};

// 获取建议类型配置
export const getSuggestionType = (type) => {
  const types = {
    deepen: { title: '深耕现有领域', icon: '📈', color: 'blue', bg: 'bg-blue-50', border: 'border-blue-200' },
    breakthrough: { title: '能力突破', icon: '⚡', color: 'green', bg: 'bg-green-50', border: 'border-green-200' },
    switch: { title: '赛道转换', icon: '🔄', color: 'purple', bg: 'bg-purple-50', border: 'border-purple-200' },
    side: { title: '副业发展', icon: '💡', color: 'orange', bg: 'bg-orange-50', border: 'border-orange-200' },
  };
  return types[type] || types.deepen;
};
