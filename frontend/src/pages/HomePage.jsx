import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useResumeAnalysis } from '../hooks/useResumeAnalysis';
import { trendService } from '../services/api';
import { TrendingUp, Target, Lightbulb, ArrowRight, BarChart3, Sparkles, Briefcase, Coffee } from 'lucide-react';

const features = [
  {
    icon: Sparkles,
    title: '发现隐藏能力',
    description: '深入分析您的时间投入，挖掘那些被忽视的独特技能',
    color: 'bg-purple-100 text-purple-600',
  },
  {
    icon: Target,
    title: '精准职业匹配',
    description: '结合市场趋势，推荐最适合您的职业发展方向',
    color: 'bg-blue-100 text-blue-600',
  },
  {
    icon: Lightbulb,
    title: '个性化建议',
    description: '基于您的背景，提供三大方向的职业发展策略',
    color: 'bg-green-100 text-green-600',
  },
  {
    icon: BarChart3,
    title: '简历深度拆解',
    description: '快速分析简历内容，了解自我挖掘程度与职位匹配度',
    color: 'bg-amber-100 text-amber-600',
  },
];

const HomePage = () => {
  const { user } = useAuth();
  const { reports, fetchReports } = useResumeAnalysis();
  const [hotTracks, setHotTracks] = useState([]);

  useEffect(() => {
    fetchReports();
    trendService.getHotTracks()
      .then((response) => {
        setHotTracks(response.data.slice(0, 5));
      })
      .catch(() => {});
  }, [fetchReports]);

  const recentReport = reports[0];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero区域 */}
      <div className="bg-gradient-to-r from-primary-600 via-accent-500 to-primary-500 rounded-3xl p-8 lg:p-12 text-white mb-12">
        <div className="max-w-3xl">
          <h1 className="text-3xl lg:text-5xl font-bold mb-4">
            发现您的
            <span className="text-yellow-200">隐藏潜力</span>
          </h1>
          <p className="text-lg text-white/80 mb-8">
            基于"时间投入不会说谎"的理念，帮助您发现那些习以为常却极具价值的能力，找到真正适合自己的职业方向。
          </p>
          <div className="flex flex-wrap gap-4">
            <a
              href="/upload"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary-600 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
            >
              <Briefcase className="w-5 h-5" />
              开始分析
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/summary"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 text-white rounded-xl font-semibold hover:bg-white/30 transition-colors"
            >
              <Coffee className="w-5 h-5" />
              填写自我总结
            </a>
          </div>
        </div>
      </div>

      {/* 功能介绍 */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className={`w-12 h-12 ${feature.color} rounded-xl flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* 最近报告 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary-500" />
            最近分析
          </h2>
          {recentReport ? (
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900">分析报告 #{recentReport.id.slice(-6).toUpperCase()}</span>
                  <span className="text-sm text-gray-500">{new Date(recentReport.createdAt).toLocaleDateString('zh-CN')}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-2xl font-bold text-primary-600">{recentReport.overallScore}</span>
                  <span className="text-gray-500">综合评分</span>
                </div>
              </div>
              <a
                href={`/reports/${recentReport.id}`}
                className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
              >
                查看详情
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 mb-4">还没有分析报告</p>
              <a
                href="/upload"
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                开始第一次分析
              </a>
            </div>
          )}
        </div>

        {/* 热门赛道 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-accent-500" />
            热门职业赛道
          </h2>
          {hotTracks.length > 0 ? (
            <div className="space-y-3">
              {hotTracks.map((track, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gradient-to-r from-accent-50/50 to-transparent rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 bg-accent-100 text-accent-600 rounded-full flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-medium text-gray-900">{track.name}</p>
                      <p className="text-xs text-gray-500">{track.description}</p>
                    </div>
                  </div>
                  <span className={`text-sm font-medium ${track.growth > 50 ? 'text-green-600' : 'text-blue-600'}`}>
                    +{track.growth}%
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">加载中...</p>
            </div>
          )}
        </div>
      </div>

      {/* 理念展示 */}
      <div className="mt-12 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            "时间投入不会说谎"
          </h2>
          <p className="text-gray-600 leading-relaxed">
            无论是工作中的专业积累，还是生活中的兴趣爱好，每一份时间投入都会留下痕迹。
            我们相信，那些您习以为常的技能和经验，正是您独特的竞争优势。
            让我们一起发现它们，开启新的职业可能。
          </p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
