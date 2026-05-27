import { useState, useEffect } from 'react';
import { useResumeAnalysis } from '../hooks/useResumeAnalysis';
import { FileText, Clock, Palette, Star, Save, CheckCircle, TrendingUp } from 'lucide-react';

const SummaryPage = () => {
  const { summaries, createSummary, updateSummary, fetchSummaries } = useResumeAnalysis();
  const [formData, setFormData] = useState({
    timeDistribution: {
      work: 40,
      study: 15,
      hobbies: 15,
      sports: 10,
      social: 10,
      other: 10,
    },
    hobbies: [],
    newHobby: '',
    insignificantSkills: [],
    newSkill: '',
    achievements: [],
    newAchievement: '',
    additionalNotes: '',
  });
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    fetchSummaries();
  }, [fetchSummaries]);

  useEffect(() => {
    if (summaries.length > 0) {
      const latest = summaries[0];
      setFormData({
        timeDistribution: latest.timeDistribution || formData.timeDistribution,
        hobbies: latest.hobbies || [],
        newHobby: '',
        insignificantSkills: latest.insignificantSkills || [],
        newSkill: '',
        achievements: latest.achievements || [],
        newAchievement: '',
        additionalNotes: latest.additionalNotes || '',
      });
    }
  }, [summaries]);

  const handleTimeChange = (key, value) => {
    const numValue = parseInt(value) || 0;
    const currentTotal = Object.entries(formData.timeDistribution)
      .filter(([k]) => k !== key)
      .reduce((sum, [, v]) => sum + v, 0);
    const maxValue = 100 - currentTotal;
    const finalValue = Math.min(Math.max(0, numValue), maxValue);
    
    setFormData(prev => ({
      ...prev,
      timeDistribution: {
        ...prev.timeDistribution,
        [key]: finalValue,
      },
    }));
  };

  const addHobby = () => {
    if (formData.newHobby.trim()) {
      setFormData(prev => ({
        ...prev,
        hobbies: [...prev.hobbies, formData.newHobby.trim()],
        newHobby: '',
      }));
    }
  };

  const removeHobby = (index) => {
    setFormData(prev => ({
      ...prev,
      hobbies: prev.hobbies.filter((_, i) => i !== index),
    }));
  };

  const addSkill = () => {
    if (formData.newSkill.trim()) {
      setFormData(prev => ({
        ...prev,
        insignificantSkills: [...prev.insignificantSkills, formData.newSkill.trim()],
        newSkill: '',
      }));
    }
  };

  const removeSkill = (index) => {
    setFormData(prev => ({
      ...prev,
      insignificantSkills: prev.insignificantSkills.filter((_, i) => i !== index),
    }));
  };

  const addAchievement = () => {
    if (formData.newAchievement.trim()) {
      setFormData(prev => ({
        ...prev,
        achievements: [...prev.achievements, formData.newAchievement.trim()],
        newAchievement: '',
      }));
    }
  };

  const removeAchievement = (index) => {
    setFormData(prev => ({
      ...prev,
      achievements: prev.achievements.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    const data = {
      timeDistribution: formData.timeDistribution,
      hobbies: formData.hobbies,
      insignificantSkills: formData.insignificantSkills,
      achievements: formData.achievements,
      additionalNotes: formData.additionalNotes,
    };

    const result = summaries.length > 0
      ? await updateSummary(summaries[0].id, data)
      : await createSummary(data);

    if (result.success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } else {
      alert(result.message);
    }
    
    setSaving(false);
  };

  const timeLabels = {
    work: '工作',
    study: '学习',
    hobbies: '爱好',
    sports: '运动',
    social: '社交',
    other: '其他',
  };

  const timeColors = {
    work: 'bg-blue-500',
    study: 'bg-green-500',
    hobbies: 'bg-purple-500',
    sports: 'bg-orange-500',
    social: 'bg-pink-500',
    other: 'bg-gray-500',
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* 标题 */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">自我总结</h1>
        <p className="text-gray-600">请客观描述您的时间投入和积累，这将帮助我们更好地发现您的潜力</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 时间分配 */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-primary-500" />
            <h2 className="text-lg font-semibold text-gray-900">每周时间分配（%）</h2>
          </div>
          
          <div className="space-y-4">
            {Object.entries(timeLabels).map(([key, label]) => (
              <div key={key} className="flex items-center gap-4">
                <span className="w-16 text-gray-700">{label}</span>
                <div className="flex-1">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={formData.timeDistribution[key]}
                    onChange={(e) => handleTimeChange(key, e.target.value)}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${timeColors[key]}`} />
                  <span className="w-12 text-right font-medium text-gray-900">{formData.timeDistribution[key]}%</span>
                </div>
              </div>
            ))}
          </div>
          
          {/* 时间分布可视化 */}
          <div className="mt-6">
            <div className="flex h-4 rounded-lg overflow-hidden">
              {Object.entries(formData.timeDistribution).map(([key, value]) => (
                <div
                  key={key}
                  className={`${timeColors[key]} transition-all`}
                  style={{ width: `${value}%` }}
                  title={timeLabels[key]}
                />
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-2 text-center">
              总计：{Object.values(formData.timeDistribution).reduce((a, b) => a + b, 0)}%
            </p>
          </div>
        </div>

        {/* 兴趣爱好 */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <Palette className="w-5 h-5 text-accent-500" />
            <h2 className="text-lg font-semibold text-gray-900">长期坚持的兴趣爱好</h2>
          </div>
          
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={formData.newHobby}
                onChange={(e) => setFormData(prev => ({ ...prev, newHobby: e.target.value }))}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addHobby())}
                placeholder="输入爱好后按回车或点击添加"
                className="flex-1 px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500/20 focus:border-accent-500"
              />
              <button
                type="button"
                onClick={addHobby}
                className="px-4 py-2 bg-accent-500 text-white rounded-xl hover:bg-accent-600 transition-colors"
              >
                添加
              </button>
            </div>
            
            {formData.hobbies.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.hobbies.map((hobby, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-accent-50 text-accent-600 rounded-full text-sm"
                  >
                    {hobby}
                    <button
                      type="button"
                      onClick={() => removeHobby(index)}
                      className="hover:text-accent-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 自认为微不足道的技能 */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <Star className="w-5 h-5 text-yellow-500" />
            <h2 className="text-lg font-semibold text-gray-900">自认为"微不足道"但长期坚持的技能</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            例如：能通过口味识别薯片品牌、坚持每周做手账、对某种游戏非常精通等
          </p>
          
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={formData.newSkill}
                onChange={(e) => setFormData(prev => ({ ...prev, newSkill: e.target.value }))}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                placeholder="输入技能后按回车或点击添加"
                className="flex-1 px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500/20 focus:border-yellow-500"
              />
              <button
                type="button"
                onClick={addSkill}
                className="px-4 py-2 bg-yellow-500 text-white rounded-xl hover:bg-yellow-600 transition-colors"
              >
                添加
              </button>
            </div>
            
            {formData.insignificantSkills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.insignificantSkills.map((skill, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-yellow-50 text-yellow-600 rounded-full text-sm"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(index)}
                      className="hover:text-yellow-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 非工作成就 */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-green-500" />
            <h2 className="text-lg font-semibold text-gray-900">非工作场景下的成就</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            例如：在某个社区担任管理员、组织过大型活动、获得过某些比赛奖项等
          </p>
          
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={formData.newAchievement}
                onChange={(e) => setFormData(prev => ({ ...prev, newAchievement: e.target.value }))}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAchievement())}
                placeholder="输入成就后按回车或点击添加"
                className="flex-1 px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
              />
              <button
                type="button"
                onClick={addAchievement}
                className="px-4 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors"
              >
                添加
              </button>
            </div>
            
            {formData.achievements.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.achievements.map((achievement, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-600 rounded-full text-sm"
                  >
                    {achievement}
                    <button
                      type="button"
                      onClick={() => removeAchievement(index)}
                      className="hover:text-green-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 其他补充 */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-5 h-5 text-gray-500" />
            <h2 className="text-lg font-semibold text-gray-900">其他补充说明</h2>
          </div>
          <textarea
            value={formData.additionalNotes}
            onChange={(e) => setFormData(prev => ({ ...prev, additionalNotes: e.target.value }))}
            placeholder="如果有其他想告诉我们的内容，可以在这里补充..."
            rows={4}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-500/20 focus:border-gray-500 resize-none"
          />
        </div>

        {/* 保存按钮 */}
        <button
          type="submit"
          disabled={saving}
          className="w-full py-4 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-xl hover:from-primary-600 hover:to-accent-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {saveSuccess ? (
            <>
              <CheckCircle className="w-5 h-5" />
              保存成功
            </>
          ) : saving ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Save className="w-5 h-5" />
              保存自我总结
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default SummaryPage;
