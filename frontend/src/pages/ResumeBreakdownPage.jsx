import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FileText, Tag, Briefcase, Target, CheckCircle, AlertCircle, ChevronRight, ArrowRight, Sparkles, Trophy } from 'lucide-react';
import api from '../services/api';

const ResumeBreakdownPage = () => {
  const { resumeId } = useParams();
  const navigate = useNavigate();
  const [resume, setResume] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTarget, setSelectedTarget] = useState('');

  const targetJobs = [
    { id: 'frontend', name: '前端开发工程师', description: 'React/Vue/JavaScript' },
    { id: 'backend', name: '后端开发工程师', description: 'Node.js/Java/Python' },
    { id: 'fullstack', name: '全栈开发工程师', description: '前后端全链路' },
    { id: 'product', name: '产品经理', description: '产品设计与管理' },
    { id: 'design', name: 'UI/UX设计师', description: '用户界面设计' },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resumeRes, analysisRes] = await Promise.all([
          api.get(`/resumes/${resumeId}`),
          api.get(`/resumes/${resumeId}/breakdown`),
        ]);
        setResume(resumeRes.data);
        setAnalysis(analysisRes.data);
      } catch (err) {
        console.error('获取数据失败:', err);
        setError(err.response?.data?.message || '获取数据失败，请稍后重试');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [resumeId]);

  const handleTargetSelect = async (jobId) => {
    setSelectedTarget(jobId);
    try {
      const res = await api.post(`/resumes/${resumeId}/match`, { targetJob: jobId });
      setAnalysis(prev => ({ ...prev, matchResult: res.data }));
    } catch (error) {
      console.error('匹配分析失败:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-lg mb-2">加载失败</div>
          <div className="text-gray-600">{error}</div>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            重新加载
          </button>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-600 text-lg mb-2">暂无分析数据</div>
          <div className="text-gray-400">请等待分析完成后再试</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <div className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/" className="flex items-center gap-2 text-blue-600 font-semibold">
                <FileText className="w-6 h-6" />
                职业发展平台
              </Link>
              <ChevronRight className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">简历拆解</span>
              <ChevronRight className="w-4 h-4 text-gray-400" />
              <span className="text-gray-800 font-medium truncate max-w-xs">
                {resume?.filename || '未知简历'}
              </span>
            </div>
            <Link 
              to="/reports" 
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              查看完整分析报告
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* 目标职位选择 */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-600" />
            选择目标职位（用于匹配度分析）
          </h3>
          <div className="flex flex-wrap gap-3">
            {targetJobs.map(job => (
              <button
                key={job.id}
                onClick={() => handleTargetSelect(job.id)}
                className={`px-4 py-2 rounded-lg border-2 transition-all ${
                  selectedTarget === job.id
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-blue-300 text-gray-700'
                }`}
              >
                <div className="font-medium">{job.name}</div>
                <div className="text-xs opacity-70">{job.description}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 左侧：自我挖掘分析 */}
          <div className="space-y-6">
            {/* 基本信息完整性 */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                基本信息挖掘
              </h3>
              <div className="space-y-4">
                {analysis?.basicInfo?.map((item, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className={`mt-1 w-5 h-5 rounded-full flex items-center justify-center ${
                      item.complete ? 'bg-green-100' : 'bg-yellow-100'
                    }`}>
                      {item.complete ? (
                        <CheckCircle className="w-3 h-3 text-green-600" />
                      ) : (
                        <AlertCircle className="w-3 h-3 text-yellow-600" />
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-gray-800">{item.label}</div>
                      <div className="text-sm text-gray-500">{item.value || '未填写'}</div>
                      {!item.complete && item.suggestion && (
                        <div className="text-xs text-yellow-600 mt-1">{item.suggestion}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 技能挖掘 */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Tag className="w-5 h-5 text-blue-600" />
                技能挖掘
              </h3>
              <div className="space-y-4">
                {analysis?.skills?.map((category, index) => (
                  <div key={index}>
                    <div className="font-medium text-gray-700 mb-2">{category.name}</div>
                    <div className="flex flex-wrap gap-2">
                      {category.items.map((skill, skillIndex) => (
                        <span
                          key={skillIndex}
                          className={`px-3 py-1 rounded-full text-sm ${
                            skill.strength ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {skill.name}
                          {skill.level && ` (${skill.level})`}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 右侧：工作经历与匹配度 */}
          <div className="space-y-6">
            {/* 亮点分析 */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl shadow-sm p-6 border border-amber-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-600" />
                个人亮点与成就
              </h3>
              <div className="space-y-3">
                {resume?.parsedData?.highlights?.map((highlight, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-white rounded-lg shadow-sm">
                    <Sparkles className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{highlight}</span>
                  </div>
                )) || (
                  <div className="text-center py-4 text-gray-400">
                    <p>暂无检测到亮点数据</p>
                    <p className="text-xs mt-1">亮点将从您的工作经历和项目经验中自动提取</p>
                  </div>
                )}
              </div>
            </div>

            {/* 工作经历分析 */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-blue-600" />
                工作经历分析
              </h3>
              <div className="space-y-4">
                {analysis?.experience?.map((exp, index) => (
                  <div key={index} className="border-l-4 border-blue-500 pl-4">
                    <div className="font-medium text-gray-800">{exp.position}</div>
                    <div className="text-sm text-gray-500">{exp.company} · {exp.period}</div>
                    <div className="mt-2 space-y-2">
                      {exp.highlights.map((highlight, hIndex) => (
                        <div key={hIndex} className="flex items-start gap-2 text-sm text-gray-600">
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <span>{highlight}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 匹配度分析 */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-600" />
                目标职位匹配度
              </h3>
              {analysis?.matchResult ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-800">
                        {targetJobs.find(j => j.id === selectedTarget)?.name}
                      </div>
                      <div className="text-sm text-gray-500">匹配度分析</div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-blue-600">
                        {analysis.matchResult.matchScore}%
                      </div>
                      <div className="text-xs text-gray-500">综合匹配度</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">技能匹配</span>
                        <span className="font-medium">{analysis.matchResult.skillMatch}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-500 rounded-full transition-all"
                          style={{ width: `${analysis.matchResult.skillMatch}%` }}
                        ></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">经验匹配</span>
                        <span className="font-medium">{analysis.matchResult.experienceMatch}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full transition-all"
                          style={{ width: `${analysis.matchResult.experienceMatch}%` }}
                        ></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">潜力评估</span>
                        <span className="font-medium">{analysis.matchResult.potential}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-purple-500 rounded-full transition-all"
                          style={{ width: `${analysis.matchResult.potential}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 p-4 bg-amber-50 rounded-lg">
                    <div className="font-medium text-amber-800 mb-2">匹配建议</div>
                    <ul className="space-y-1">
                      {analysis.matchResult.suggestions.map((suggestion, index) => (
                        <li key={index} className="text-sm text-amber-700 flex items-start gap-2">
                          <span>•</span>
                          <span>{suggestion}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <Target className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>请先选择目标职位进行匹配分析</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeBreakdownPage;