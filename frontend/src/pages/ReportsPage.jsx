import { useState, useEffect } from 'react';
import { useResumeAnalysis } from '../hooks/useResumeAnalysis';
import { BarChart3, Calendar, ArrowRight, Download, Eye, RefreshCw } from 'lucide-react';

const ReportsPage = () => {
  const { reports, resumes, summaries, createReport, fetchReports, fetchResumes, fetchSummaries } = useResumeAnalysis();
  const [selectedResume, setSelectedResume] = useState('');
  const [selectedSummary, setSelectedSummary] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    fetchReports();
    fetchResumes();
    fetchSummaries();
  }, [fetchReports, fetchResumes, fetchSummaries]);

  const handleAnalyze = async () => {
    if (!selectedResume || !selectedSummary) {
      alert('请先选择简历和自我总结');
      return;
    }
    
    setAnalyzing(true);
    const result = await createReport(selectedResume, selectedSummary);
    
    if (result.success) {
      await fetchReports();
    } else {
      alert(result.message);
    }
    
    setAnalyzing(false);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* 标题 */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">分析报告</h1>
        <p className="text-gray-600">查看您的职业分析报告，发现隐藏的潜力</p>
      </div>

      {/* 创建新报告 */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">创建新分析报告</h2>
        
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {/* 选择简历 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">选择简历</label>
            <select
              value={selectedResume}
              onChange={(e) => setSelectedResume(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            >
              <option value="">请选择简历</option>
              {resumes.filter(r => r.status === 'completed').map((resume) => (
                <option key={resume.id} value={resume.id}>
                  {resume.fileName}
                </option>
              ))}
            </select>
            {resumes.filter(r => r.status === 'completed').length === 0 && (
              <p className="text-sm text-gray-500 mt-2">暂无已解析的简历，请先上传简历</p>
            )}
          </div>

          {/* 选择自我总结 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">选择自我总结</label>
            <select
              value={selectedSummary}
              onChange={(e) => setSelectedSummary(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            >
              <option value="">请选择自我总结</option>
              {summaries.map((summary) => (
                <option key={summary.id} value={summary.id}>
                  自我总结 #{summary.id.slice(-6).toUpperCase()}
                </option>
              ))}
            </select>
            {summaries.length === 0 && (
              <p className="text-sm text-gray-500 mt-2">暂无自我总结，请先填写</p>
            )}
          </div>
        </div>

        <button
          onClick={handleAnalyze}
          disabled={analyzing || !selectedResume || !selectedSummary}
          className="w-full py-3 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-xl hover:from-primary-600 hover:to-accent-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {analyzing ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              分析中...
            </>
          ) : (
            <>
              <BarChart3 className="w-5 h-5" />
              开始分析
            </>
          )}
        </button>
      </div>

      {/* 报告列表 */}
      {reports.length > 0 ? (
        <div className="space-y-4">
          {reports.map((report) => (
            <div
              key={report.id}
              className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      分析报告 #{report.id.slice(-6).toUpperCase()}
                    </h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      report.status === 'completed'
                        ? 'bg-green-100 text-green-600'
                        : report.status === 'analyzing'
                        ? 'bg-yellow-100 text-yellow-600'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {report.status === 'completed' ? '已完成' : report.status === 'analyzing' ? '分析中' : '待处理'}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(report.createdAt).toLocaleDateString('zh-CN')}
                    </span>
                  </div>

                  {report.status === 'completed' && (
                    <div className="mt-4 flex items-center gap-6">
                      <div>
                        <span className="text-3xl font-bold text-primary-600">{report.overallScore}</span>
                        <span className="text-gray-500 ml-2">综合评分</span>
                      </div>
                      <div className="h-10 w-px bg-gray-200" />
                      <div>
                        <p className="text-sm text-gray-500">发现隐藏能力</p>
                        <p className="text-lg font-semibold text-accent-600">
                          {report.hiddenAbilities?.length || 0} 项
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {report.status === 'completed' && (
                    <>
                      <a
                        href={`/report/${report.id}`}
                        className="px-4 py-2 bg-primary-50 text-primary-600 rounded-xl font-medium hover:bg-primary-100 transition-colors flex items-center gap-2"
                      >
                        <Eye className="w-4 h-4" />
                        查看
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-12 border border-gray-100 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">还没有分析报告</h3>
          <p className="text-gray-500 mb-6">上传简历并填写自我总结后，即可生成分析报告</p>
          <a
            href="/upload"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors"
          >
            开始分析
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
