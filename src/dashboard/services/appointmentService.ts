import apiClient from './api';
import { Appointment } from '../types';

export interface AppointmentCreateData {
  patientId: string;
  date: string;
  time: string;
  duration: number;
  type: 'session' | 'evaluation' | 'followup';
  notes?: string;
}

export interface AppointmentUpdateData extends Partial<AppointmentCreateData> {
  status?: 'scheduled' | 'completed' | 'cancelled' | 'noshow';
}

export interface AppointmentFilters {
  date?: string;
  patientId?: string;
  status?: string;
  type?: string;
  startDate?: string;
  endDate?: string;
}

class AppointmentService {
  async getAppointments(filters: AppointmentFilters = {}): Promise<Appointment[]> {
    try {
      const params = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, value.toString());
        }
      });

      const response = await apiClient.get(`/appointments/?${params.toString()}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des rendez-vous');
    }
  }

  async getAppointment(id: string): Promise<Appointment> {
    try {
      const response = await apiClient.get(`/appointments/${id}/`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération du rendez-vous');
    }
  }

  async createAppointment(appointmentData: AppointmentCreateData): Promise<Appointment> {
    try {
      const response = await apiClient.post('/appointments/', appointmentData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la création du rendez-vous');
    }
  }

  async updateAppointment(id: string, appointmentData: AppointmentUpdateData): Promise<Appointment> {
    try {
      const response = await apiClient.patch(`/appointments/${id}/`, appointmentData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la mise à jour du rendez-vous');
    }
  }

  async deleteAppointment(id: string): Promise<void> {
    try {
      await apiClient.delete(`/appointments/${id}/`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression du rendez-vous');
    }
  }

  async getAvailableSlots(date: string, duration: number = 45): Promise<string[]> {
    try {
      const response = await apiClient.get(`/appointments/available-slots/?date=${date}&duration=${duration}`);
      return response.data.slots;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la récupération des créneaux disponibles');
    }
  }
}

export const appointmentService = new AppointmentService();