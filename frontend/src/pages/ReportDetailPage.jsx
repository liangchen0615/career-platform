import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useResumeAnalysis } from '../hooks/useResumeAnalysis';
import { ArrowLeft, Download, Sparkles, TrendingUp, Target, Lightbulb, Award, BarChart3 } from 'lucide-react';
import { getAbilityLevel, getSuggestionType } from '../utils/helpers';

const ReportDetailPage = () => {
  const { id } = useParams();
  const { getReport, reportService } = useResumeAnalysis();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      const result = await getReport(id);
      if (result.success) {
        setReport(result.data);
      } else {
        alert(result.message);
      }
      setLoading(false);
    };
    fetchReport();
  }, [id, getReport]);

  const handleExport = async () => {
    try {
      const response = await reportService.exportPDF(id);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `职业分析报告_${id.slice(-6)}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert('导出失败');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">报告不存在</p>
        <a href="/reports" className="text-primary-600 hover:text-primary-700 mt-4 block">
          返回报告列表
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* 顶部导航 */}
      <div className="flex items-center justify-between mb-8">
        <a
          href="/reports"
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          返回报告列表
        </a>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
        >
          <Download className="w-4 h-4" />
          导出PDF
        </button>
      </div>

      {/* 报告标题 */}
      <div className="bg-gradient-to-r from-primary-600 via-accent-500 to-primary-500 rounded-2xl p-8 text-white mb-8">
        <div className="flex items-center gap-3 mb-2">
          <BarChart3 className="w-6 h-6" />
          <h1 className="text-2xl font-bold">职业分析报告</h1>
        </div>
        <p className="text-white/80 mb-4">报告编号：{report.id.slice(-6).toUpperCase()}</p>
        <div className="flex items-center gap-6">
          <div>
            <span className="text-4xl font-bold">{report.overallScore}</span>
            <span className="text-white/80 ml-2">综合评分</span>
          </div>
          <div className="h-12 w-px bg-white/30" />
          <div>
            <p className="text-sm text-white/80">分析时间</p>
            <p className="font-medium">{new Date(report.createdAt).toLocaleDateString('zh-CN')}</p>
          </div>
        </div>
      </div>

      {/* 能力雷达图 */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">能力分布</h2>
        <div className="flex justify-center">
          <svg viewBox="0 0 200 200" className="w-80 h-80">
            {/* 网格 */}
            {[1, 0.75, 0.5, 0.25].map((scale, i) => (
              <polygon
                key={i}
                points={Object.entries(report.abilities || {}).map((_, j) => {
                  const angle = (j * 2 * Math.PI) / Object.keys(report.abilities || {}).length - Math.PI / 2;
                  const x = 100 + 80 * scale * Math.cos(angle);
                  const y = 100 + 80 * scale * Math.sin(angle);
                  return `${x},${y}`;
                }).join(' ')}
                className="fill-gray-100 stroke-gray-200 stroke-width-1"
              />
            ))}
            {/* 轴线 */}
            {Object.entries(report.abilities || {}).map((_, i) => {
              const angle = (i * 2 * Math.PI) / Object.keys(report.abilities || {}).length - Math.PI / 2;
              const x = 100 + 80 * Math.cos(angle);
              const y = 100 + 80 * Math.sin(angle);
              return (
                <line key={i} x1="100" y1="100" x2={x} y2={y} className="stroke-gray-200" />
              );
            })}
            {/* 数据区域 */}
            <polygon
              points={Object.entries(report.abilities || {}).map(([_, value], i) => {
                const angle = (i * 2 * Math.PI) / Object.keys(report.abilities || {}).length - Math.PI / 2;
                const x = 100 + 80 * (value / 100) * Math.cos(angle);
                const y = 100 + 80 * (value / 100) * Math.sin(angle);
                return `${x},${y}`;
              }).join(' ')}
              className="fill-primary-500/20 stroke-primary-500 stroke-width-2"
            />
            {/* 标签 */}
            {Object.entries(report.abilities || {}).map(([label, value], i) => {
              const angle = (i * 2 * Math.PI) / Object.keys(report.abilities || {}).length - Math.PI / 2;
              const x = 100 + 95 * Math.cos(angle);
              const y = 100 + 95 * Math.sin(angle);
              return (
                <text key={i} x={x} y={y} textAnchor="middle" className="fill-gray-700 text-xs font-medium">
                  {label}
                </text>
              );
            })}
          </svg>
        </div>
        {/* 能力列表 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          {Object.entries(report.abilities || {}).map(([name, score]) => {
            const level = getAbilityLevel(score);
            return (
              <div key={name} className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-500 mb-1">{name}</p>
                <p className="text-2xl font-bold text-gray-900">{score}</p>
                <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${level.bg} ${level.color}`}>
                  {level.level}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 发现的隐藏能力 */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 mb-8">
        <div className="flex items-center gap-2 mb-6">
          <Sparkles className="w-5 h-5 text-accent-500" />
          <h2 className="text-lg font-semibold text-gray-900">发现的隐藏能力</h2>
          <span className="px-2 py-0.5 bg-accent-100 text-accent-600 rounded-full text-xs font-medium">
            {report.hiddenAbilities?.length || 0} 项
          </span>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {report.hiddenAbilities?.map((ability, index) => (
            <div key={index} className="p-4 bg-accent-50 rounded-xl">
              <div className="flex items-start gap-3">
                <Award className="w-5 h-5 text-accent-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-gray-900">{ability.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{ability.description}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {ability.tags?.map((tag, i) => (
                      <span key={i} className="px-2 py-0.5 bg-white text-accent-600 rounded-full text-xs">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 职业发展建议 */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900">职业发展建议</h2>
        
        {report.suggestions && Object.entries(report.suggestions).map(([type, data]) => {
          const config = getSuggestionType(type);
          return (
            <div key={type} className={`bg-white rounded-2xl p-6 border ${config.border}`}>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{config.icon}</span>
                <h3 className="text-lg font-semibold text-gray-900">{config.title}</h3>
              </div>
              <ul className="space-y-3">
                {data.items?.map((item, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium ${
                      type === 'deepen' ? 'bg-blue-100 text-blue-600' :
                      type === 'breakthrough' ? 'bg-green-100 text-green-600' :
                      'bg-purple-100 text-purple-600'
                    }`}>
                      {index + 1}
                    </span>
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* 核心优势 */}
      {report.strengths && report.strengths.length > 0 && (
        <div className="mt-8 bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center gap-2 mb-6">
            <Target className="w-5 h-5 text-green-500" />
            <h2 className="text-lg font-semibold text-gray-900">核心优势</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {report.strengths.map((strength, index) => (
              <span key={index} className="px-4 py-2 bg-green-50 text-green-700 rounded-xl text-sm font-medium">
                {strength}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 热门赛道推荐 */}
      {report.hotTracks && report.hotTracks.length > 0 && (
        <div className="mt-8 bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-accent-500" />
            <h2 className="text-lg font-semibold text-gray-900">匹配的热门赛道</h2>
          </div>
          <div className="space-y-3">
            {report.hotTracks.map((track, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <h3 className="font-semibold text-gray-900">{track.name}</h3>
                  <p className="text-sm text-gray-500">{track.description}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">匹配度</p>
                  <p className={`text-lg font-bold ${track.matchScore >= 70 ? 'text-green-600' : track.matchScore >= 50 ? 'text-blue-600' : 'text-gray-600'}`}>
                    {track.matchScore}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportDetailPage;
