import { useState, useEffect } from 'react';
import { useResumeAnalysis } from '../hooks/useResumeAnalysis';
import { Upload, FileText, Trash2, CheckCircle, AlertCircle } from 'lucide-react';
import { formatFileSize } from '../utils/helpers';

const UploadPage = () => {
  const { resumes, uploadProgress, uploadResume, deleteResume, fetchResumes } = useResumeAnalysis();
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  useEffect(() => {
    if (uploadProgress === 100 && uploading) {
      setUploadSuccess(true);
      setUploading(false);
      setTimeout(() => setUploadSuccess(false), 3000);
    }
  }, [uploadProgress, uploading]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleFile = (file) => {
    const validExtensions = ['.pdf', '.doc', '.docx'];
    const extension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    
    if (!validExtensions.includes(extension)) {
      alert('请上传PDF、DOC或DOCX格式的文件');
      return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
      alert('文件大小不能超过10MB');
      return;
    }
    
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    
    setUploading(true);
    setUploadSuccess(false);
    
    const result = await uploadResume(selectedFile);
    
    if (result.success) {
      setSelectedFile(null);
    } else {
      setUploading(false);
      alert(result.message);
    }
  };

  const handleDelete = async (resumeId) => {
    if (window.confirm('确定要删除这份简历吗？')) {
      await deleteResume(resumeId);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* 标题 */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">上传简历</h1>
        <p className="text-gray-600">上传您的简历文件，我们将帮助您深入分析</p>
      </div>

      {/* 上传区域 */}
      <div
        className={`bg-white rounded-2xl border-2 border-dashed p-8 mb-8 transition-all ${
          isDragging
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-200 hover:border-gray-300'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleFileChange}
          className="hidden"
          id="resume-upload"
        />
        
        <div className="text-center">
          <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
            isDragging ? 'bg-primary-100' : 'bg-gray-100'
          }`}>
            <Upload className={`w-8 h-8 ${isDragging ? 'text-primary-500' : 'text-gray-400'}`} />
          </div>
          
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {isDragging ? '释放文件以上传' : '拖拽简历文件到此处'}
          </h3>
          <p className="text-gray-500 mb-4">
            或点击下方按钮选择文件
          </p>
          
          <label
            htmlFor="resume-upload"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors cursor-pointer"
          >
            <FileText className="w-5 h-5" />
            选择文件
          </label>
          
          <p className="text-sm text-gray-400 mt-4">
            支持 PDF、DOC、DOCX 格式，文件大小不超过 10MB
          </p>
        </div>
      </div>

      {/* 选中的文件 */}
      {selectedFile && (
        <div className="bg-white rounded-xl p-4 mb-8 border border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">{selectedFile.name}</p>
                <p className="text-sm text-gray-500">{formatFileSize(selectedFile.size)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {uploading && (
                <div className="w-32">
                  <div className="flex justify-between text-sm text-gray-500 mb-1">
                    <span>上传中</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
              <button
                onClick={() => setSelectedFile(null)}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          {!uploading && (
            <button
              onClick={handleUpload}
              className="mt-4 w-full py-3 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-semibold rounded-xl hover:from-primary-600 hover:to-accent-600 transition-all flex items-center justify-center gap-2"
            >
              {uploadSuccess ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  上传成功
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  开始上传
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* 已上传的简历列表 */}
      {resumes.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">已上传的简历</h2>
          <div className="space-y-3">
            {resumes.map((resume) => (
              <div
                key={resume.id}
                className="bg-white rounded-xl p-4 border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{resume.fileName}</p>
                      <p className="text-sm text-gray-500">
                        {formatFileSize(resume.fileSize)} - {new Date(resume.createdAt).toLocaleDateString('zh-CN')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      resume.status === 'completed'
                        ? 'bg-green-100 text-green-600'
                        : resume.status === 'analyzing'
                        ? 'bg-yellow-100 text-yellow-600'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {resume.status === 'completed' ? '已解析' : resume.status === 'analyzing' ? '分析中' : '待处理'}
                    </span>
                    {resume.status === 'completed' && (
                      <a
                        href={`/resume-breakdown/${resume.id}`}
                        className="px-3 py-1.5 bg-blue-100 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors"
                      >
                        拆解分析
                      </a>
                    )}
                    <button
                      onClick={() => handleDelete(resume.id)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadPage;
