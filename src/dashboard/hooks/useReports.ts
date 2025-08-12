import { useState, useEffect } from 'react';
import { Report, reportsService, ReportFilters } from '../services/reportsService';

export const useReports = (filters: ReportFilters = {}) => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
  });

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await reportsService.getReports(filters);
      setReports(response.results);
      setPagination({
        count: response.count,
        next: response.next,
        previous: response.previous,
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [JSON.stringify(filters)]);

  const createReport = async (reportData: any) => {
    try {
      const newReport = await reportsService.createReport(reportData);
      setReports(prev => [newReport, ...prev]);
      return newReport;
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const updateReport = async (id: string, reportData: any) => {
    try {
      const updatedReport = await reportsService.updateReport(id, reportData);
      setReports(prev => prev.map(r => r.id === id ? updatedReport : r));
      return updatedReport;
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const deleteReport = async (id: string) => {
    try {
      await reportsService.deleteReport(id);
      setReports(prev => prev.filter(r => r.id !== id));
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const generatePDF = async (id: string) => {
    try {
      const result = await reportsService.generatePDF(id);
      return result.pdf_url;
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const sendReport = async (id: string, recipients: string[]) => {
    try {
      await reportsService.sendReport(id, recipients);
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  return {
    reports,
    loading,
    error,
    pagination,
    refetch: fetchReports,
    createReport,
    updateReport,
    deleteReport,
    generatePDF,
    sendReport
  };
};