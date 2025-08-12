import apiClient from './api';
import { Patient } from '../types';

export interface PatientCreateData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  birthDate: string;
  gender: 'male' | 'female' | 'other';
  address?: string;
  notes?: string;
  trouble?: string;
}

export interface PatientUpdateData extends Partial<PatientCreateData> {
  status?: 'active' | 'inactive' | 'archived';
}

export interface PatientFilters {
  search?: string;
  status?: string;
  trouble?: string;
  page?: number;
  limit?: number;
}

class PatientService {
  async getPatients(filters: PatientFilters = {}): Promise< Patient[]> {
    try {
      const params = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, value.toString());
        }
      });

      const response = await apiClient.get(`/patients/?${params.toString()}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des patients');
    }
  }

  async getPatient(id: string): Promise<Patient> {
    try {
      const response = await apiClient.get(`/patients/${id}/`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération du patient');
    }
  }

  async createPatient(formData: FormData): Promise<Patient> {
    try {
      const response = await apiClient.post('/patients/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la création du patient');
    }
  }

  async updatePatient(id: string, formData: FormData): Promise<Patient> {
    try {
      const response = await apiClient.put(`/patients/${id}/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du patient');
    }
  }

  async deletePatient(id: string): Promise<void> {
    try {
      await apiClient.delete(`/patients/${id}/`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression du patient');
    }
  }

  async uploadPatientPhoto(id: string, photo: File): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('photo', photo);

      const response = await apiClient.post(`/patients/${id}/upload-photo/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data.photoUrl;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors du téléchargement de la photo');
    }
  }
}

export const patientService = new PatientService();