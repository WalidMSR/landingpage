import { useState, useEffect } from 'react';
import { MedicalRecord, medicalRecordsService, MedicalRecordFilters } from '../services/medicalRecordsService';

export const useMedicalRecords = (filters: MedicalRecordFilters = {}) => {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
  });

  const fetchRecords = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await medicalRecordsService.getMedicalRecords(filters);
      setRecords(response.results);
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
    fetchRecords();
  }, [JSON.stringify(filters)]);

  const createRecord = async (recordData: any) => {
    try {
      const newRecord = await medicalRecordsService.createMedicalRecord(recordData);
      setRecords(prev => [newRecord, ...prev]);
      return newRecord;
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const updateRecord = async (id: string, recordData: any) => {
    try {
      const updatedRecord = await medicalRecordsService.updateMedicalRecord(id, recordData);
      setRecords(prev => prev.map(r => r.id === id ? updatedRecord : r));
      return updatedRecord;
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const deleteRecord = async (id: string) => {
    try {
      await medicalRecordsService.deleteMedicalRecord(id);
      setRecords(prev => prev.filter(r => r.id !== id));
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const uploadFile = async (recordId: string, file: File, description: string = '') => {
    try {
      const uploadedFile = await medicalRecordsService.uploadFile(recordId, file, description);
      // Refresh the record to get updated attachments
      await fetchRecords();
      return uploadedFile;
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const downloadRecord = async (id: string) => {
    try {
      await medicalRecordsService.downloadRecord(id);
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  return {
    records,
    loading,
    error,
    pagination,
    refetch: fetchRecords,
    createRecord,
    updateRecord,
    deleteRecord,
    uploadFile,
    downloadRecord
  };
};