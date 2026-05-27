import { useState, useCallback } from 'react';
import { resumeService, summaryService, reportService } from '../services/api';

export const useResumeAnalysis = () => {
  const [resumes, setResumes] = useState([]);
  const [summaries, setSummaries] = useState([]);
  const [reports, setReports] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);

  // 获取用户简历列表
  const fetchResumes = useCallback(async () => {
    try {
      const response = await resumeService.getAll();
      setResumes(response.data);
    } catch (error) {
      console.error('获取简历列表失败:', error);
    }
  }, []);

  // 获取自我总结列表
  const fetchSummaries = useCallback(async () => {
    try {
      const response = await summaryService.getByUserId();
      setSummaries(response.data);
    } catch (error) {
      console.error('获取自我总结失败:', error);
    }
  }, []);

  // 获取分析报告列表
  const fetchReports = useCallback(async () => {
    try {
      const response = await reportService.getAll();
      setReports(response.data);
    } catch (error) {
      console.error('获取报告列表失败:', error);
    }
  }, []);

  // 上传简历
  const uploadResume = useCallback(async (file) => {
    setUploadProgress(0);
    try {
      const response = await resumeService.upload(file, (progress) => {
        setUploadProgress(progress);
      });
      await fetchResumes();
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || '上传失败' };
    }
  }, [fetchResumes]);

  // 创建自我总结
  const createSummary = useCallback(async (data) => {
    try {
      const response = await summaryService.create(data);
      await fetchSummaries();
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || '创建失败' };
    }
  }, [fetchSummaries]);

  // 创建分析报告
  const createReport = useCallback(async (resumeId, summaryId) => {
    setAnalyzing(true);
    try {
      const response = await reportService.create(resumeId, summaryId);
      await fetchReports();
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || '分析失败' };
    } finally {
      setAnalyzing(false);
    }
  }, [fetchReports]);

  // 获取报告详情
  const getReport = useCallback(async (reportId) => {
    try {
      const response = await reportService.getById(reportId);
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || '获取报告失败' };
    }
  }, []);

  // 删除简历
  const deleteResume = useCallback(async (resumeId) => {
    try {
      await resumeService.delete(resumeId);
      await fetchResumes();
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || '删除失败' };
    }
  }, [fetchResumes]);

  return {
    resumes,
    summaries,
    reports,
    uploadProgress,
    analyzing,
    fetchResumes,
    fetchSummaries,
    fetchReports,
    uploadResume,
    createSummary,
    createReport,
    getReport,
    deleteResume,
  };
};
