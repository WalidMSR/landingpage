import React, { useState, useMemo, useEffect } from 'react';
import { 
  Calendar, Plus, ChevronLeft, ChevronRight, 
  Grid, List, Edit, Trash2, Clock, User
} from 'lucide-react';
import { Button } from '../../components/ui-ortho/Button.tsx';
import { Card } from '../../components/ui-ortho/Card.tsx';
import { Badge } from '../../components/ui-ortho/Badge.tsx';
import { Modal } from '../../components/ui-ortho/Modal.tsx';
import { Toast } from '../../components/ui-ortho/Toast.tsx';
import { AppointmentForm } from './AppointmentForm.tsx';
import { useNavigate } from 'react-router-dom';
import { useAppointments } from '../../hooks/useAppointments.ts';
import { usePatients } from '../../hooks/usePatients.ts';
import { usePractitioners } from '../../hooks/usePractitioners.ts';


  
export interface Appointment {
  id: string;
  patientId: string;
  // practitionerId: string; // Added practitionerId to align with AppointmentForm
  date: string;
  startTime: string; // correspond à start_time en backend
  duration: number;
  type: 'session' | 'evaluation' | 'followup';
  notes?: string;
  status: 'scheduled' | 'completed' | 'cancelled'; // Statuts alignés avec AppointmentForm
}

export type CalendarView = 'month' | 'week' | 'day';

const APPOINTMENTS_API = 'http://127.0.0.1:8000/api/appointments/';
const PATIENTS_API = 'http://127.0.0.1:8000/api/patients/';

function isAppointmentInSlot(appointment: Appointment, slotHour: string) {
  const [startHour, startMinute] = appointment.startTime.split(':').map(Number);
  const slotStart = Number(slotHour);
  const durationHours = Math.ceil(appointment.duration / 60);

  // Calcule l'heure de fin
  const endHour = startHour + durationHours;

  // Le rendez-vous occupe le créneau si slotStart est entre startHour et endHour-1
  return slotStart >= startHour && slotStart < endHour;
}


export const AppointmentsCalendar: React.FC = () => {
  const routerNavigate = useNavigate();

  const [view, setView] = useState<CalendarView>('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  interface Patient {
    id: string;
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
  }

  const [patients, setPatients] = useState<Patient[]>([]);

  // Charger patients depuis API
  const fetchPatients = async () => {
    try {
      const res = await fetch(PATIENTS_API);
      if (!res.ok) throw new Error('Erreur chargement patients');
      const data = await res.json();
      const formattedPatients: Patient[] = data.map((p: any) => ({
        id: p.id.toString(),
        nom: p.nom,
        prenom: p.prenom,
        email: p.email,
        telephone: p.telephone,
      }));
      setPatients(formattedPatients);
    } catch (error) {
      console.error(error);
      setToast({ message: 'Erreur lors du chargement des patients', type: 'error' });
    }
  };

  // Charger rendez-vous depuis API
  const fetchAppointments = async () => {
    try {
      const res = await fetch(APPOINTMENTS_API);
      if (!res.ok) throw new Error('Erreur chargement rendez-vous');
      const data = await res.json();
      const formattedAppointments: Appointment[] = data.map((item: any) => ({
        id: item.id.toString(),
        patientId: item.patient.toString(),
        date: item.date,
        startTime: item.start_time,
        duration: item.duration,
        type: item.type,
        notes: item.notes || '',
        status: item.status || 'scheduled',
      }));
      setAppointments(formattedAppointments);
    } catch (error) {
      console.error(error);
      setToast({ message: 'Erreur lors du chargement des rendez-vous', type: 'error' });
    }
  };

  useEffect(() => {
    fetchPatients();
    fetchAppointments();
  }, []);

  // CRUD operations
  const getCSRFToken = () => {
    const cookieValue = document.cookie
      .split('; ')
      .find(row => row.startsWith('csrftoken='))
      ?.split('=')[1];
    return cookieValue || '';
  };
  
  const addAppointment = async (appointmentData: Omit<Appointment, 'id'>) => {
    setLoading(true);
    try {
      const payload = {
        patient: appointmentData.patientId,
        date: appointmentData.date,
        start_time: appointmentData.startTime,
        duration: appointmentData.duration,
        type: appointmentData.type,
        notes: appointmentData.notes,
      };
      const csrfToken = getCSRFToken();
      const res = await fetch(APPOINTMENTS_API, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-CSRFToken': csrfToken,
        },
        credentials: 'include', // Important pour envoyer cookies
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Erreur ajout rendez-vous');
      const newAppointment = await res.json();
      setAppointments((prev) => [
              ...prev,
              {
                id: newAppointment.id.toString(),
                patientId: newAppointment.patient.toString(),
                 // Added practitionerId practitionerId: newAppointment.practitioner.toString(),
                date: newAppointment.date,
                startTime: newAppointment.start_time,
                duration: newAppointment.duration,
                type: newAppointment.type,
                notes: newAppointment.notes || '',
                status: newAppointment.status || 'scheduled',
              },
            ]);
      setShowModal(false);
      setToast({ message: 'Rendez-vous ajouté avec succès', type: 'success' });
      routerNavigate('/dashboard/appointments');
    } catch (error) {
      console.error(error);
      setToast({ message: 'Erreur lors de l\'ajout du rendez-vous', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const updateAppointment = async (id: string, appointmentData: Omit<Appointment, 'id'>) => {
    setLoading(true);
    try {
      const payload = {
        patient: appointmentData.patientId,
        date: appointmentData.date,
        start_time: appointmentData.startTime,
        duration: appointmentData.duration,
        type: appointmentData.type,
        notes: appointmentData.notes,
        status: appointmentData.status, // Ajout du statut ici
      };
  
      const csrfToken = getCSRFToken();
      const res = await fetch(`${APPOINTMENTS_API}${id}/`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'X-CSRFToken': csrfToken,
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
  
      if (!res.ok) throw new Error('Erreur mise à jour rendez-vous');
  
      const updatedAppointment = await res.json();
  
      setAppointments((prev) =>
              prev.map((appt) =>
                appt.id === id
                  ? {
                      ...appt,
                      patientId: updatedAppointment.patient.toString(),
                       // Added practitionerId practitionerId: updatedAppointment.practitioner.toString(),
                      date: updatedAppointment.date,
                      startTime: updatedAppointment.start_time,
                      duration: updatedAppointment.duration,
                      type: updatedAppointment.type,
                      notes: updatedAppointment.notes || '',
                      status: updatedAppointment.status || 'scheduled',
                    }
                  : appt
              )
            );
      setShowModal(false);
      setEditingAppointment(null);
      setToast({ message: 'Rendez-vous modifié avec succès', type: 'success' });
    } catch (error) {
      console.error(error);
      setToast({ message: 'Erreur lors de la modification du rendez-vous', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const deleteAppointment = async (id: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce rendez-vous ?')) return;
    try {
      const csrfToken = getCSRFToken();
      const res = await fetch(`${APPOINTMENTS_API}${id}/`, {
        method: 'DELETE',
        headers: {
          'X-CSRFToken': csrfToken,
        },
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Erreur suppression rendez-vous');
      setAppointments((prev) => prev.filter((appt) => appt.id !== id));
      setToast({ message: 'Rendez-vous supprimé avec succès', type: 'success' });
    } catch (error) {
      console.error(error);
      setToast({ message: 'Erreur lors de la suppression du rendez-vous', type: 'error' });
    }
  };

  // Utilitaires

  const getPatientById = (id: string) => patients.find((p) => p.id === id);

  const getAppointmentsForDay = (date: Date) => {
    const dateStr = date.toLocaleDateString('fr-FR', { year: 'numeric', month: '2-digit', day: '2-digit' });
    return appointments.filter((appt) => {
      const appointmentDate = new Date(appt.date).toLocaleDateString('fr-FR', { year: 'numeric', month: '2-digit', day: '2-digit' });
      return appointmentDate === dateStr;
    });
  };

  // Navigation

  const navigate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (view === 'month') {
      newDate.setMonth(currentDate.getMonth() + (direction === 'next' ? 1 : -1));
    } else if (view === 'week') {
      newDate.setDate(currentDate.getDate() + (direction === 'next' ? 7 : -7));
    } else {
      newDate.setDate(currentDate.getDate() + (direction === 'next' ? 1 : -1));
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => setCurrentDate(new Date());

  // Génération des jours pour semaine et mois

  const generateWeekDays = (date: Date) => {
    const day = (date.getDay() + 6) % 7; // Ajuste pour commencer la semaine le lundi
    const monday = new Date(date);
    monday.setDate(date.getDate() - day);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  };

  const generateMonthDays = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDay = (firstDay.getDay() + 6) % 7; // Ajuste pour commencer la semaine le lundi
    const start = new Date(firstDay);
    start.setDate(firstDay.getDate() - startDay);
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  };

  const weekDays = useMemo(() => generateWeekDays(currentDate), [currentDate]);
  const monthDays = useMemo(() => generateMonthDays(currentDate), [currentDate]);

  // Créneaux horaires

  const timeSlots = Array.from({ length: 13 }, (_, i) => `${(i + 8).toString().padStart(2, '0')}:00`);

  // Formatage date

  const formatDate = (date: Date) => date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  const formatDay = (date: Date) => date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });

  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  };

  const isCurrentMonth = (date: Date) =>
    date.getMonth() === currentDate.getMonth() &&
    date.getFullYear() === currentDate.getFullYear();

  const isCurrentPeriod = () => {
    const today = new Date();

    if (view === 'month') {
      return currentDate.getMonth() === today.getMonth() &&
        currentDate.getFullYear() === today.getFullYear();
    } else if (view === 'week') {
      return weekDays.some(day =>
        day.getDate() === today.getDate() &&
        day.getMonth() === today.getMonth() &&
        day.getFullYear() === today.getFullYear()
      );
    } else {
      return currentDate.getDate() === today.getDate() &&
        currentDate.getMonth() === today.getMonth() &&
        currentDate.getFullYear() === today.getFullYear();
    }
  };

  const getTodayButtonText = () => {
    if (isCurrentPeriod()) {
      switch (view) {
        case 'month': return 'Ce mois';
        case 'week': return 'Cette semaine';
        case 'day': return 'Aujourd\'hui';
        default: return 'Aujourd\'hui';
      }
    } else {
      switch (view) {
        case 'month': return 'Mois actuel';
        case 'week': return 'Semaine actuelle';
        case 'day': return 'Aujourd\'hui';
        default: return 'Aujourd\'hui';
      }
    }
  };

  // Affichage badges

  const getAppointmentTypeBadge = (type: string) => {
    switch (type) {
      case 'session': return <Badge variant="primary">Séance</Badge>;
      case 'evaluation': return <Badge variant="secondary">Évaluation</Badge>;
      case 'followup': return <Badge variant="success">Suivi</Badge>;
      default: return <Badge>Autre</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'scheduled': return <Badge variant="primary">Programmé</Badge>;
      case 'completed': return <Badge variant="success">Terminé</Badge>;
      case 'cancelled': return <Badge variant="danger">Annulé</Badge>;
      default: return <Badge>Inconnu</Badge>;
    }
  };

  const getPatientName = (appointment: Appointment) => {
    const patient = getPatientById(appointment.patientId);
    return patient ? `${patient.nom} ${patient.prenom}` : 'Patient inconnu';
  };

  // Modals & CRUD handlers

  const handleAddAppointment = (appointmentData: Omit<Appointment, 'id'>) => {
    addAppointment(appointmentData);
  };

  const handleUpdateAppointment = (appointmentData: Omit<Appointment, 'id'>) => {
    if (!editingAppointment) return;
    updateAppointment(editingAppointment.id, appointmentData);
  };

  const handleDeleteAppointment = (appointmentId: string) => {
    deleteAppointment(appointmentId);
  };

  const openEditModal = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingAppointment(null);
  };

  // Rendu carte rendez-vous

  const renderAppointmentCard = (appointment: Appointment, isSmall = false) => {
    const patient = getPatientById(appointment.patientId);

    return (
      <div
        key={appointment.id}
        className={`bg-blue-50 border border-blue-200 rounded-lg p-2 cursor-pointer hover:bg-blue-100 transition-colors ${
          isSmall ? 'text-xs' : 'text-sm'
        }`}
      >
        <div className="flex items-center justify-between mb-1">
          <span className="font-medium truncate">
            {patient ? `${patient.nom} ${patient.prenom}` : 'Patient inconnu'}
          </span>
          <div className="flex space-x-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                openEditModal(appointment);
              }}
              className="text-blue-600 hover:text-blue-800"
            >
              <Edit size={14} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteAppointment(appointment.id);
              }}
              className="text-red-600 hover:text-red-800"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-xs text-gray-600">
          <Clock size={12} />
          <span>{appointment.startTime} ({appointment.duration} min)</span>
        </div>

        <div className="mt-1 flex flex-col items-start space-y-2">
          {getAppointmentTypeBadge(appointment.type)}
          {!isSmall && getStatusBadge(appointment.status)}
        </div>
      </div>
    );
  };

  // JSX rendu principal

  return (
    <div className="space-y-6 mt-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2 ">Gestion des rendez-vous</h3>
          <p className="text-gray-600">Créer, modifier et gérer les rendez-vous de votre cabinet</p>
        </div>
        <Button
          variant="primary"
          icon={<Plus size={18} />}
          onClick={() => setShowModal(true)}
        >
          Nouveau rendez-vous
        </Button>
      </div>

      <Card>
        {/* Contrôles calendrier */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              icon={<ChevronLeft size={16} />}
              onClick={() => navigate('prev')}
            />
            <Button
              variant={isCurrentPeriod() ? 'primary' : 'outline'}
              size="sm"
              onClick={goToToday}
              className={isCurrentPeriod() ? 'bg-blue-600 text-white' : ''}
            >
              {getTodayButtonText()}
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<ChevronRight size={16} />}
              onClick={() => navigate('next')}
            />
            <h3 className="text-md font-semibold text-gray-900">
              {view === 'month'
                ? currentDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
                : view === 'week'
                  ? `${formatDate(weekDays[0])} - ${formatDate(weekDays[6])}`
                  : formatDate(currentDate)
              }
            </h3>
          </div>

          <div className="inline-flex rounded-lg shadow-sm">
            <Button
              variant={view === 'month' ? 'primary' : 'outline'}
              size="sm"
              icon={<Calendar size={16} />}
              onClick={() => setView('month')}
              className="rounded-r-none"
            >
              Mois
            </Button>
            <Button
              variant={view === 'week' ? 'primary' : 'outline'}
              size="sm"
              icon={<Grid size={16} />}
              onClick={() => setView('week')}
              className="rounded-none border-l-0"
            >
              Semaine
            </Button>
            <Button
              variant={view === 'day' ? 'primary' : 'outline'}
              size="sm"
              icon={<List size={16} />}
              onClick={() => setView('day')}
              className="rounded-l-none border-l-0"
            >
              Jour
            </Button>
          </div>
        </div>

        {/* Contenu calendrier */}
        <div className="border rounded-lg overflow-hidden">
          {view === 'month' && (
            <>
              {/* En-tête mois */}
              <div className="grid grid-cols-7 border-b bg-gray-50">
                {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((day) => (
                  <div key={day} className="p-3 text-center font-medium text-gray-700">
                    {day}
                  </div>
                ))}
              </div>

              {/* Jours du mois */}
              <div className="grid grid-cols-7">
                {monthDays.map((date, index) => {
                  const dayAppointments = getAppointmentsForDay(date);
                  return (
                    <div
                      key={index}
                      className={`min-h-[120px] p-2 border-b border-r relative ${
                        !isCurrentMonth(date) ? 'bg-gray-50' : ''
                      } ${isToday(date) ? 'bg-blue-50' : ''}`}
                    >
                      <div className={`text-sm font-medium mb-2 ${
                        !isCurrentMonth(date) ? 'text-gray-400' : isToday(date) ? 'text-blue-600' : 'text-gray-900'
                      }`}>
                        {date.getDate()}
                      </div>

                      <div className="space-y-1">
                        {dayAppointments.slice(0, 2).map(appointment =>
                          renderAppointmentCard(appointment, true)
                        )}
                        {dayAppointments.length > 2 && (
                          <div className="text-xs text-gray-500 p-1">
                            +{dayAppointments.length - 2} autres
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {view === 'week' && (
            <>
              {/* En-tête semaine */}
              <div className="grid grid-cols-8 border-b bg-gray-50">
                <div className="p-3"></div>
                {weekDays.map((day, index) => (
                  <div
                    key={index}
                    className={`p-3 text-center border-l ${
                      isToday(day) ? 'bg-blue-50 text-blue-600 font-semibold' : ''
                    }`}
                  >
                    <div className="font-medium">{formatDay(day)}</div>
                  </div>
                ))}
              </div>

              {/* Créneaux horaires semaine */}
              {timeSlots.map((time) => (
                <div key={time} className="grid grid-cols-8 border-b last:border-b-0">
                  <div className="p-3 text-sm text-gray-500 border-r bg-gray-50 text-center">
                    {time}
                  </div>
                  {weekDays.map((day, dayIndex) => {
                    const dayAppointments = getAppointmentsForDay(day);
                    // const appointmentsAtTime = dayAppointments.filter(a =>
                    //   a.startTime.startsWith(time.split(':')[0])
                    // );
                    
                    const appointmentsAtTime = dayAppointments.filter(a =>
                    isAppointmentInSlot(a, time.split(':')[0])
                  );

                    return (
                      <div
                        key={dayIndex}
                        className={`min-h-[60px] p-2 border-l relative ${
                          isToday(day) ? 'bg-blue-50' : ''
                        }`}
                      >
                        <div className="space-y-1">
                          {appointmentsAtTime.map(appointment =>
                            renderAppointmentCard(appointment)
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </>
          )}

          {view === 'day' && (
            <div className="divide-y">
              {timeSlots.map((time) => {
                const dayAppointments = getAppointmentsForDay(currentDate);
                const appointmentsAtTime = dayAppointments.filter(a =>
                  a.startTime.startsWith(time.split(':')[0])
                );
                return (
                  <div key={time} className="flex">
                    <div className="w-20 p-4 text-sm text-gray-500 border-r bg-gray-50">
                      {time}
                    </div>
                    <div className="flex-1 min-h-[80px] p-4">
                      <div className="space-y-2">
                        {appointmentsAtTime.map(appointment =>
                          renderAppointmentCard(appointment)
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>

      {/* Modal formulaire */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingAppointment ? 'Modifier le rendez-vous' : 'Nouveau rendez-vous'}
        size="md"
      >
        <AppointmentForm
          patients={patients}
          appointment={editingAppointment || undefined}
          onSubmit={editingAppointment ? handleUpdateAppointment : handleAddAppointment}
          onCancel={closeModal}
          loading={loading}
        />
      </Modal>

      {/* Toast notifications */}
      <Toast
        message={toast?.message || ''}
        type={toast?.type || 'success'}
        isVisible={!!toast}
        onClose={() => setToast(null)}
      />
    </div>
  );
};

export default AppointmentsCalendar;
