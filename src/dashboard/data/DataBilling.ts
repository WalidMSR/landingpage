export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  address: string;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'admin' | 'therapist' | 'secretary';
}

export interface Invoice {
  id: string;
  patientId: string;
  amount: number;
  date: string;
  status: 'paid' | 'pending' | 'overdue';
  description: string;
  dueDate: string;
  practitionerId: string;
}

export interface Transaction {
  id: string;
  invoiceId: string;
  amount: number;
  date: string;
  type: 'payment' | 'refund';
  method: 'cash' | 'card' | 'transfer' | 'check';
  description: string;
}

export const mockPatients: Patient[] = [
  {
    id: '1',
    firstName: 'Marie',
    lastName: 'Dubois',
    email: 'marie.dubois@email.com',
    phone: '01 23 45 67 89',
    dateOfBirth: '1985-03-15',
    address: '123 Rue de la Paix, 75001 Paris'
  },
  {
    id: '2',
    firstName: 'Pierre',
    lastName: 'Martin',
    email: 'pierre.martin@email.com',
    phone: '01 23 45 67 90',
    dateOfBirth: '1978-07-22',
    address: '456 Avenue des Champs, 75008 Paris'
  },
  {
    id: '3',
    firstName: 'Sophie',
    lastName: 'Bernard',
    email: 'sophie.bernard@email.com',
    phone: '01 23 45 67 91',
    dateOfBirth: '1992-11-08',
    address: '789 Boulevard Saint-Germain, 75006 Paris'
  },
  {
    id: '4',
    firstName: 'Jean',
    lastName: 'Leroy',
    email: 'jean.leroy@email.com',
    phone: '01 23 45 67 92',
    dateOfBirth: '1980-05-12',
    address: '321 Rue de Rivoli, 75004 Paris'
  },
  {
    id: '5',
    firstName: 'Claire',
    lastName: 'Moreau',
    email: 'claire.moreau@email.com',
    phone: '01 23 45 67 93',
    dateOfBirth: '1987-09-30',
    address: '654 Avenue Montaigne, 75008 Paris'
  }
];

export const mockUsers: User[] = [
  {
    id: '1',
    firstName: 'Dr. Anne',
    lastName: 'Dupont',
    email: 'anne.dupont@cabinet.com',
    role: 'therapist'
  },
  {
    id: '2',
    firstName: 'Dr. Michel',
    lastName: 'Rousseau',
    email: 'michel.rousseau@cabinet.com',
    role: 'therapist'
  },
  {
    id: '3',
    firstName: 'Isabelle',
    lastName: 'Petit',
    email: 'isabelle.petit@cabinet.com',
    role: 'secretary'
  }
];

export const mockInvoices: Invoice[] = [
  {
    id: '1',
    patientId: '1',
    amount: 80,
    date: '2024-01-15',
    status: 'paid',
    description: 'Séance de thérapie individuelle',
    dueDate: '2024-01-30',
    practitionerId: '1'
  },
  {
    id: '2',
    patientId: '2',
    amount: 120,
    date: '2024-01-16',
    status: 'pending',
    description: 'Séance de thérapie de couple',
    dueDate: '2024-01-31',
    practitionerId: '1'
  },
  {
    id: '3',
    patientId: '3',
    amount: 90,
    date: '2024-01-17',
    status: 'paid',
    description: 'Consultation initiale',
    dueDate: '2024-02-01',
    practitionerId: '2'
  },
  {
    id: '4',
    patientId: '4',
    amount: 80,
    date: '2024-01-18',
    status: 'overdue',
    description: 'Séance de suivi',
    dueDate: '2024-01-25',
    practitionerId: '2'
  },
  {
    id: '5',
    patientId: '5',
    amount: 100,
    date: '2024-01-19',
    status: 'pending',
    description: 'Thérapie familiale',
    dueDate: '2024-02-03',
    practitionerId: '1'
  },
  {
    id: '6',
    patientId: '1',
    amount: 80,
    date: '2024-01-22',
    status: 'paid',
    description: 'Séance de suivi',
    dueDate: '2024-02-06',
    practitionerId: '1'
  }
];

export const mockTransactions: Transaction[] = [
  {
    id: '1',
    invoiceId: '1',
    amount: 80,
    date: '2024-01-15',
    type: 'payment',
    method: 'card',
    description: 'Paiement facture #1 - Marie Dubois'
  },
  {
    id: '2',
    invoiceId: '3',
    amount: 90,
    date: '2024-01-17',
    type: 'payment',
    method: 'cash',
    description: 'Paiement facture #3 - Sophie Bernard'
  },
  {
    id: '3',
    invoiceId: '6',
    amount: 80,
    date: '2024-01-22',
    type: 'payment',
    method: 'transfer',
    description: 'Paiement facture #6 - Marie Dubois'
  }
];