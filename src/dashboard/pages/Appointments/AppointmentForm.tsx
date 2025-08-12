import React, { useState, useEffect } from 'react';
import { Button } from '../../components/ui-ortho/Button';
import axios from 'axios';
import apiClient from '../../services/api';

export interface Patient {
  id: string;
  nom: string;
  prenom: string;
  email?: string;
  telephone?: string;
}
export interface Practitioner {
  id: string;
  nom: string;
  prenom: string;
  specialite: string;
  email?: string;
  telephone?: string;
  practitionerId: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  // practitionerId?: string; // Added practitionerId
  date: string;
  startTime: string;
  duration: number;
  type: 'session' | 'evaluation' | 'followup';
  notes?: string;
  status: 'scheduled' | 'completed' | 'cancelled';
}

interface AppointmentFormProps {
  patients: Patient[];
  appointment?: Appointment;
  onSubmit: (appointmentData: Omit<Appointment, 'id'>) => void;
  onCancel: () => void;
  loading?: boolean;
}


export const AppointmentForm: React.FC<AppointmentFormProps> = ({
  patients,
  appointment,
  onSubmit,
  onCancel,
  loading = false
}) => {
  const [formData, setFormData] = useState({
    patientId: '',
    // practitionerId: '', // Added practitionerId
    date: '',
    startTime: '',
    duration: 60,
    type: 'session' as 'session' | 'evaluation' | 'followup',
    notes: '',
    status: 'scheduled' as 'scheduled' | 'completed' | 'cancelled'
  });

  // États séparés pour les heures et minutes
  const [selectedHour, setSelectedHour] = useState('09');
  const [selectedMinute, setSelectedMinute] = useState('00');

  // Générer les options d'heures (7h à 20h)
  const hourOptions = Array.from({ length: 14 }, (_, i) => {
    const hour = i + 7;
    return {
      value: hour.toString().padStart(2, '0'),
      label: `${hour.toString().padStart(2, '0')}h`
    };
  });

  // Options des minutes (par intervalles de 15 minutes)
  const minuteOptions = [
    { value: '00', label: '00' },
    { value: '15', label: '15' },
    { value: '30', label: '30' },
    { value: '45', label: '45' }
  ];

  useEffect(() => {
    if (appointment) {
      const [hour, minute] = appointment.startTime.split(':');
      setFormData({
        patientId: appointment.patientId,
        // practitionerId: appointment.practitionerId || '', // Ensure practitionerId is included
        date: appointment.date,
        startTime: appointment.startTime,
        duration: appointment.duration,
        type: appointment.type,
        notes: appointment.notes || '',
        status: appointment.status
      });
      setSelectedHour(hour);
      setSelectedMinute(minute);
    }
  }, [appointment]);

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Synchronise startTime avec les sélections heure/minute
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      startTime: `${selectedHour}:${selectedMinute}`
    }));
  }, [selectedHour, selectedMinute]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  //const [practitioners, setPractitioners] = useState<Practitioner[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]); // Added state for appointments

const [toast, setToast] = useState<{ message: string; type: 'error' | 'success' } | null>(null);


const getCSRFToken = () => {
    const cookieValue = document.cookie
      .split('; ')
      .find(row => row.startsWith('csrftoken='))
      ?.split('=')[1];
    return cookieValue || '';
  };
  console.log('CSRF token:', getCSRFToken);

useEffect(() => {
  const fetchAppointments = async () => {
  try {
    const response = await apiClient.get('/appointments', {
      headers: { 'X-CSRFToken': getCSRFToken() },
      withCredentials: true,
    });

    const data = response.data;

    // Your formatting logic here
    const formattedAppointments: Appointment[] = data.map((item: any) => ({
      id: item.id.toString(),
      patientId: item.patient.toString(),
      //practitionerId: item.practitioner.toString(),
      date: item.date,
      startTime: item.start_time,
      duration: item.duration,
      type: item.type,
      notes: item.notes || '',
      status: item.status || 'scheduled',
    }));

    setAppointments(formattedAppointments);

    // Extract unique practitioners logic remains unchanged
    /* const uniquePractitioners = Array.from(
      new Map(
        data.map((item: any) => [
          item.practitioner,
          {
            id: item.practitioner.toString(),
            nom: item.practitioner_data?.nom || 'Inconnu',
            prenom: item.practitioner_data?.prenom || 'Inconnu',
            specialite: item.practitioner_data?.specialite || 'Inconnu',
          },
        ])
      ).values()
    );
    setPractitioners(uniquePractitioners as Practitioner[]); */
     
  } catch (error) {
    console.error("Erreur API:", error);
    setToast({ message: 'Erreur lors du chargement des rendez-vous', type: 'error' });
  }
};

  fetchAppointments();
}, []);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Patient *
        </label>
        <select
          value={formData.patientId}
          onChange={(e) => handleChange('patientId', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          required
        >
          <option value="">Sélectionner un patient</option>
          {patients.map(patient => (
            <option key={patient.id} value={patient.id}>
              {patient.nom} {patient.prenom}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date *
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => handleChange('date', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Heure *
          </label>
          <div className="flex space-x-2">
            <select
              value={selectedHour}
              onChange={(e) => setSelectedHour(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              {hourOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <span className="flex items-center text-gray-500 font-medium">:</span>
            <select
              value={selectedMinute}
              onChange={(e) => setSelectedMinute(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              {minuteOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Durée (minutes) *
          </label>
          <select
            value={formData.duration}
            onChange={(e) => handleChange('duration', Number(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value={30}>30 minutes</option>
            <option value={45}>45 minutes</option>
            <option value={60}>1 heure</option>
            <option value={90}>1h30</option>
            <option value={120}>2 heures</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Type *
          </label>
          <select
            value={formData.type}
            onChange={(e) => handleChange('type', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="session">Séance</option>
            <option value="evaluation">Évaluation</option>
            <option value="followup">Suivi</option>
          </select>
        </div>
      </div>

      {appointment && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Statut
          </label>
          <select
            value={formData.status}
            onChange={(e) => handleChange('status', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="scheduled">Programmé</option>
            <option value="completed">Terminé</option>
            <option value="cancelled">Annulé</option>
          </select>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notes
        </label>
        <textarea
          value={formData.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Notes supplémentaires..."
        />
      </div>

      {/* <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Praticien
        </label>
        <select
          value={formData.practitionerId}
          onChange={(e) => handleChange('practitionerId', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          
        >
          <option value="">Sélectionner un praticien</option>
          {practitioners.map(practitioner => (
            <option key={practitioner.id} value={practitioner.id}>
              {practitioner.nom} {practitioner.prenom} ({practitioner.specialite})
            </option>
          ))}
        </select>
      </div> */}

      <div className="flex justify-end space-x-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          Annuler
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={loading}
        >
          {loading ? 'Enregistrement...' : appointment ? 'Modifier' : 'Ajouter'}
        </Button>
      </div>
    </form>
  );
};

export default AppointmentForm;
