import { useState, useEffect } from 'react';
import { Patient } from '../types';
import { patientService, PatientFilters } from '../services/patientService';

export const usePatients = (filters: PatientFilters = {}) => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1
  });

  const fetchPatients = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await patientService.getPatients(filters);
      setPatients(response.patients);
      setPagination({
        total: response.total,
        page: response.page,
        totalPages: response.totalPages
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [JSON.stringify(filters)]);

  const createPatient = async (patientData: any) => {
    try {
      const newPatient = await patientService.createPatient(patientData);
      setPatients(prev => [newPatient, ...prev]);
      return newPatient;
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const updatePatient = async (id: string, patientData: any) => {
    try {
      const updatedPatient = await patientService.updatePatient(id, patientData);
      setPatients(prev => prev.map(p => p.id === id ? updatedPatient : p));
      return updatedPatient;
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const deletePatient = async (id: string) => {
    try {
      await patientService.deletePatient(id);
      setPatients(prev => prev.filter(p => p.id !== id));
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  return {
    patients,
    loading,
    error,
    pagination,
    refetch: fetchPatients,
    createPatient,
    updatePatient,
    deletePatient
  };
};