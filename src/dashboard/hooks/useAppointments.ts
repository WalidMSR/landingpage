import { useState, useEffect } from 'react';
import { Appointment } from '../types';
import { appointmentService, AppointmentFilters } from '../services/appointmentService';

export const useAppointments = (filters: AppointmentFilters = {}) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await appointmentService.getAppointments(filters);
      setAppointments(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [JSON.stringify(filters)]);

  const createAppointment = async (appointmentData: any) => {
    try {
      const newAppointment = await appointmentService.createAppointment(appointmentData);
      setAppointments(prev => [...prev, newAppointment]);
      return newAppointment;
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const updateAppointment = async (id: string, appointmentData: any) => {
    try {
      const updatedAppointment = await appointmentService.updateAppointment(id, appointmentData);
      setAppointments(prev => prev.map(a => a.id === id ? updatedAppointment : a));
      return updatedAppointment;
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  const deleteAppointment = async (id: string) => {
    try {
      await appointmentService.deleteAppointment(id);
      setAppointments(prev => prev.filter(a => a.id !== id));
    } catch (err: any) {
      throw new Error(err.message);
    }
  };

  return {
    appointments,
    loading,
    error,
    refetch: fetchAppointments,
    createAppointment,
    updateAppointment,
    deleteAppointment
  };
};