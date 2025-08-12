import React from 'react';
import { Clock, User, FileText } from 'lucide-react';
import { Card } from '../ui-ortho/Card';
import { Table, TableHead, TableBody, TableRow, TableCell } from '../ui-ortho/Table';
import { Badge } from '../ui-ortho/Badge';
import { Button } from '../ui-ortho/Button';
import { mockAppointments, mockPatients } from '../../data/mockData';

export const RecentAppointments: React.FC = () => {
  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0];
  
  // Filter appointments for today and upcoming
  const appointments = mockAppointments
    .filter(appointment => appointment.date >= today)
    .sort((a, b) => {
      // Sort by date first
      if (a.date !== b.date) {
        return a.date > b.date ? 1 : -1;
      }
      // Then by time
      return a.time > b.time ? 1 : -1;
    })
    .slice(0, 5); // Limit to 5 appointments

  // Get patient data for each appointment
  const appointmentsWithPatient = appointments.map(appointment => {
    const patient = mockPatients.find(p => p.id === appointment.patientId);
    return { ...appointment, patient };
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'scheduled':
        return <Badge variant="primary">Planifié</Badge>;
      case 'completed':
        return <Badge variant="success">Terminé</Badge>;
      case 'cancelled':
        return <Badge variant="danger">Annulé</Badge>;
      case 'noshow':
        return <Badge variant="warning">Absence</Badge>;
      default:
        return <Badge>Inconnu</Badge>;
    }
  };

  const getAppointmentType = (type: string) => {
    switch (type) {
      case 'session':
        return <Badge variant="info">Séance</Badge>;
      case 'evaluation':
        return <Badge variant="secondary">Évaluation</Badge>;
      case 'followup':
        return <Badge variant="success">Suivi</Badge>;
      default:
        return <Badge>Autre</Badge>;
    }
  };

  return (
    <Card 
      title="Rendez-vous à venir" 
      subtitle="Consultez et gérez vos prochains rendez-vous"
      footer={
        <div className="flex justify-end">
          <Button 
            variant="outline" 
            size="sm"
            icon={<Clock size={16} />}
          >
            Voir tous les rendez-vous
          </Button>
        </div>
      }
    >
      <Table>
        <TableHead>
          <TableRow>
            <TableCell isHeader>Patient</TableCell>
            <TableCell isHeader>Date & Heure</TableCell>
            <TableCell isHeader>Type</TableCell>
            <TableCell isHeader>Statut</TableCell>
            <TableCell isHeader align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {appointmentsWithPatient.map((appointment) => (
            <TableRow key={appointment.id} isClickable>
              <TableCell className="font-medium text-gray-900">
                {appointment.patient?.firstName} {appointment.patient?.lastName}
              </TableCell>
              <TableCell>
                <div className="flex items-center">
                  <Clock size={16} className="mr-2 text-gray-400" />
                  <span>
                    {new Date(appointment.date).toLocaleDateString('fr-FR', { 
                      day: '2-digit', 
                      month: '2-digit' 
                    })} à {appointment.time}
                  </span>
                </div>
              </TableCell>
              <TableCell>{getAppointmentType(appointment.type)}</TableCell>
              <TableCell>{getStatusBadge(appointment.status)}</TableCell>
              <TableCell align="right">
                <div className="flex items-center justify-end space-x-2">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    icon={<User size={16} />}
                  >
                    <span className="sr-only">Voir patient</span>
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    icon={<FileText size={16} />}
                  >
                    <span className="sr-only">Rapport</span>
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
          
          {appointmentsWithPatient.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-8">
                <p className="text-gray-500">Aucun rendez-vous à venir</p>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  );
};