export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  email: string;
  phone: string;
  address: string;
  medicalHistory: string;
  createdAt: string;
}

export interface Report {
  id: string;
  patientId: string;
  type: 'session' | 'standard' | 'diagnostic';
  date: string;
  content: string;
  createdBy: string;
  status: 'draft' | 'completed';
  title?: string;
}

export const mockPatients: Patient[] = [
  {
    id: '1',
    firstName: 'Sophie',
    lastName: 'Martin',
    dateOfBirth: '1985-03-15',
    email: 'sophie.martin@email.com',
    phone: '06 12 34 56 78',
    address: '123 Rue de la Paix, 75001 Paris',
    medicalHistory: 'Troubles de la déglutition suite à un AVC',
    createdAt: '2023-01-15'
  },
  {
    id: '2',
    firstName: 'Lucas',
    lastName: 'Dubois',
    dateOfBirth: '2015-07-22',
    email: 'parent.dubois@email.com',
    phone: '06 98 76 54 32',
    address: '456 Avenue des Fleurs, 69002 Lyon',
    medicalHistory: 'Bégaiement développemental',
    createdAt: '2023-02-10'
  },
  {
    id: '3',
    firstName: 'Marie',
    lastName: 'Leroy',
    dateOfBirth: '1978-11-08',
    email: 'marie.leroy@email.com',
    phone: '06 55 44 33 22',
    address: '789 Boulevard du Soleil, 13001 Marseille',
    medicalHistory: 'Dysphonie fonctionnelle',
    createdAt: '2023-03-05'
  }
];

export const mockReports: Report[] = [
  {
    id: '1',
    patientId: '1',
    type: 'session',
    date: '2023-11-15',
    content: 'Séance de rééducation de la déglutition. Progrès notables dans la coordination des mouvements.',
    createdBy: '1',
    status: 'completed',
    title: 'Séance de rééducation - Déglutition'
  },
  {
    id: '2',
    patientId: '2',
    type: 'session',
    date: '2023-11-14',
    content: 'Travail sur la fluidité verbale. Exercices de respiration et de relaxation.',
    createdBy: '1',
    status: 'draft',
    title: 'Séance de fluidité verbale'
  },
  {
    id: '3',
    patientId: '3',
    type: 'session',
    date: '2023-11-13',
    content: 'Rééducation vocale. Amélioration de la qualité vocale observée.',
    createdBy: '1',
    status: 'completed',
    title: 'Séance de rééducation vocale'
  }
];