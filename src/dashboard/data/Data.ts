import { Patient, Appointment, Report, User, Task, Notification, Invoice, Cabinet } from '../types';

export const mockCabinets: Cabinet[] = [
  {
    id: '1',
    name: 'Cabinet Orthophonie Paris Centre',
    address: '15 rue de Rivoli, 75001 Paris',
    phone: '01 42 36 78 90',
    email: 'contact@ortho-paris-centre.fr',
    siret: '12345678901234',
    chef_cabinet: '2',
    created_at: '2023-01-15T10:00:00Z',
    updated_at: '2023-01-15T10:00:00Z'
  },
  {
    id: '2',
    name: 'Cabinet Orthophonie Neuilly',
    address: '8 avenue Charles de Gaulle, 92200 Neuilly-sur-Seine',
    phone: '01 47 45 67 89',
    email: 'contact@ortho-neuilly.fr',
    siret: '98765432109876',
    chef_cabinet: '4',
    created_at: '2023-02-20T14:30:00Z',
    updated_at: '2023-02-20T14:30:00Z'
  }
];

export const mockPatients: Patient[] = [
  {
    id: '1',
    firstName: 'Sophie',
    lastName: 'Martin',
    email: 'sophie.martin@example.com',
    phone: '06 12 34 56 78',
    birthDate: '2015-05-12',
    gender: 'female',
    address: '15 rue des Lilas, 75011 Paris',
    lastVisit: '2023-11-10',
    nextAppointment: '2023-11-17',
    status: 'active',
    notes: 'Difficulté de prononciation des sons /r/ et /ch/',
    cabinet: '1'
  },
  {
    id: '2',
    firstName: 'Lucas',
    lastName: 'Dubois',
    email: 'parent.dubois@example.com',
    phone: '07 23 45 67 89',
    birthDate: '2018-08-23',
    gender: 'male',
    address: '8 avenue Victor Hugo, 75016 Paris',
    lastVisit: '2023-11-08',
    nextAppointment: '2023-11-15',
    status: 'active',
    notes: 'Suivi pour bégaiement léger',
    cabinet: '1'
  },
  {
    id: '3',
    firstName: 'Emma',
    lastName: 'Bernard',
    email: 'bernard.parents@example.com',
    phone: '06 34 56 78 90',
    birthDate: '2016-02-18',
    gender: 'female',
    address: '22 rue du Commerce, 75015 Paris',
    lastVisit: '2023-11-07',
    nextAppointment: '2023-11-21',
    status: 'active',
    notes: 'Dyslexie légère, difficultés en lecture',
    cabinet: '2'
  },
  {
    id: '4',
    firstName: 'Gabriel',
    lastName: 'Petit',
    email: 'famille.petit@example.com',
    phone: '07 45 67 89 01',
    birthDate: '2019-11-05',
    gender: 'male',
    address: '5 rue de la Paix, 75002 Paris',
    lastVisit: '2023-10-31',
    nextAppointment: '2023-11-14',
    status: 'active',
    notes: 'Retard de langage, vocabulaire limité pour son âge',
    cabinet: '2'
  },
  {
    id: '5',
    firstName: 'Léa',
    lastName: 'Moreau',
    email: 'moreau.parents@example.com',
    phone: '06 56 78 90 12',
    birthDate: '2017-06-30',
    gender: 'female',
    address: '47 boulevard Haussmann, 75009 Paris',
    lastVisit: '2023-11-02',
    nextAppointment: '2023-11-16',
    status: 'active',
    notes: 'Difficultés articulatoires, confusions phonémiques',
    cabinet: '1'
  }
];

export const mockAppointments: Appointment[] = [
  {
    id: '1',
    patientId: '1',
    date: '2023-11-17',
    time: '14:00',
    duration: 45,
    type: 'session',
    status: 'scheduled',
    notes: 'Séance de suivi hebdomadaire',
    cabinet: '1'
  },
  {
    id: '2',
    patientId: '2',
    date: '2023-11-15',
    time: '10:30',
    duration: 45,
    type: 'session',
    status: 'scheduled',
    notes: 'Travailler sur les exercices de fluidité',
    cabinet: '1'
  },
  {
    id: '3',
    patientId: '3',
    date: '2023-11-21',
    time: '16:00',
    duration: 45,
    type: 'session',
    status: 'scheduled',
    notes: 'Continuer les exercices de lecture',
    cabinet: '2'
  },
  {
    id: '4',
    patientId: '4',
    date: '2023-11-14',
    time: '09:15',
    duration: 45,
    type: 'session',
    status: 'scheduled',
    notes: 'Enrichissement du vocabulaire',
    cabinet: '2'
  },
  {
    id: '5',
    patientId: '5',
    date: '2023-11-16',
    time: '15:30',
    duration: 45,
    type: 'session',
    status: 'scheduled',
    notes: 'Travail sur les phonèmes difficiles',
    cabinet: '1'
  }
];

export const mockReports: Report[] = [
  {
    id: '1',
    patientId: '1',
    type: 'session',
    date: '2023-11-10',
    content: 'Sophie montre des progrès dans la prononciation du son /r/ en position initiale. Exercices à poursuivre pour la position médiane et finale.',
    createdBy: '1',
    status: 'completed',
    cabinet: '1'
  },
  {
    id: '2',
    patientId: '2',
    type: 'session',
    date: '2023-11-08',
    content: 'Lucas a bien participé aux exercices de respiration. Le bégaiement diminue lors des lectures préparées mais reste présent en expression spontanée.',
    createdBy: '1',
    status: 'completed',
    cabinet: '1'
  },
  {
    id: '3',
    patientId: '3',
    type: 'evaluation',
    date: '2023-10-24',
    content: 'Évaluation complète des capacités de lecture. Emma présente des difficultés de fusion phonémique et de lecture globale. Un programme personnalisé a été établi.',
    createdBy: '4',
    status: 'completed',
    cabinet: '2'
  }
];

export const mockUsers: User[] = [
  {
    id: '1',
    username: 'marie.dupont',
    firstName: 'Marie',
    lastName: 'Dupont',
    email: 'marie.dupont@orthocabinet.fr',
    role: 'admin',
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg'
  },
  {
    id: '2',
    username: 'jean.robert',
    firstName: 'Jean',
    lastName: 'Robert',
    email: 'jean.robert@orthocabinet.fr',
    role: 'chef_cabinet',
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
    cabinet: '1'
  },
  {
    id: '3',
    username: 'claire.durand',
    firstName: 'Claire',
    lastName: 'Durand',
    email: 'claire.durand@orthocabinet.fr',
    role: 'orthophoniste',
    avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
    cabinet: '1'
  },
  {
    id: '4',
    username: 'pierre.moreau',
    firstName: 'Pierre',
    lastName: 'Moreau',
    email: 'pierre.moreau@orthocabinet.fr',
    role: 'chef_cabinet',
    avatar: 'https://randomuser.me/api/portraits/men/52.jpg',
    cabinet: '2'
  },
  {
    id: '5',
    username: 'sophie.bernard',
    firstName: 'Sophie',
    lastName: 'Bernard',
    email: 'sophie.bernard@orthocabinet.fr',
    role: 'secretaire',
    avatar: 'https://randomuser.me/api/portraits/women/41.jpg',
    cabinet: '2'
  }
];

export const mockTasks: Task[] = [
  {
    id: '1',
    userId: '1',
    title: 'Rédiger bilan Sophie Martin',
    description: 'Finaliser le rapport d\'évaluation pour envoi au médecin',
    dueDate: '2023-11-18',
    completed: false,
    priority: 'high'
  },
  {
    id: '2',
    userId: '1',
    title: 'Commander matériel pédagogique',
    description: 'Jeux de cartes phonologiques et livres d\'exercices',
    dueDate: '2023-11-25',
    completed: false,
    priority: 'medium'
  },
  {
    id: '3',
    userId: '1',
    title: 'Appeler parents de Lucas',
    description: 'Discuter des progrès et des exercices à faire à la maison',
    dueDate: '2023-11-15',
    completed: false,
    priority: 'high'
  }
];

export const mockNotifications: Notification[] = [
  {
    id: '1',
    userId: '1',
    title: 'Nouveau rendez-vous',
    content: 'Un nouveau rendez-vous a été programmé avec Emma Bernard pour le 21/11/2023.',
    timestamp: '2023-11-14T09:23:00',
    read: false,
    type: 'info'
  },
  {
    id: '2',
    userId: '1',
    title: 'Rapport à finaliser',
    content: 'Le rapport d\'évaluation de Sophie Martin doit être finalisé avant le 18/11/2023.',
    timestamp: '2023-11-13T16:45:00',
    read: true,
    type: 'warning'
  },
  {
    id: '3',
    userId: '1',
    title: 'Paiement reçu',
    content: 'Le paiement de la famille Petit a été reçu et enregistré.',
    timestamp: '2023-11-12T11:30:00',
    read: true,
    type: 'success'
  }
];

export const mockInvoices: Invoice[] = [
  {
    id: '1',
    patientId: '1',
    date: '2023-11-10',
    amount: 50,
    status: 'paid',
    items: [
      { id: '1', description: 'Séance d\'orthophonie', quantity: 1, unitPrice: 50 }
    ],
    cabinet: '1'
  },
  {
    id: '2',
    patientId: '2',
    date: '2023-11-08',
    amount: 50,
    status: 'unpaid',
    items: [
      { id: '1', description: 'Séance d\'orthophonie', quantity: 1, unitPrice: 50 }
    ],
    cabinet: '1'
  },
  {
    id: '3',
    patientId: '3',
    date: '2023-11-07',
    amount: 120,
    status: 'paid',
    items: [
      { id: '1', description: 'Bilan orthophonique', quantity: 1, unitPrice: 120 }
    ],
    cabinet: '2'
  }
];

export const mockStats = {
  patients: {
    total: 48,
    active: 42,
    new: 3
  },
  appointments: {
    today: 6,
    thisWeek: 28,
    completed: 145,
    cancelled: 12
  },
  revenue: {
    thisMonth: 2450,
    lastMonth: 2280,
    outstanding: 350
  }
};