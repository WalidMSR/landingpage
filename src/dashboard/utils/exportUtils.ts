import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Invoice, Transaction, Patient, User } from '../data/DataBilling';

// Extend jsPDF type to include autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

export const generatePDFReport = (
  invoices: Invoice[],
  transactions: Transaction[],
  patients: Patient[],
  users: User[],
  period: string
) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;
  
  // Header
  doc.setFontSize(20);
  doc.setTextColor(40, 40, 40);
  doc.text('Bilan du Cabinet', pageWidth / 2, 20, { align: 'center' });
  
  // Period
  const periodLabel = period === 'day' ? 'Journalier' : 
                     period === 'week' ? 'Hebdomadaire' : 'Mensuel';
  doc.setFontSize(12);
  doc.setTextColor(100, 100, 100);
  doc.text(`Période: ${periodLabel}`, pageWidth / 2, 30, { align: 'center' });
  doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')}`, pageWidth / 2, 36, { align: 'center' });
  
  let yPosition = 50;
  
  // Summary metrics
  const paidInvoices = invoices.filter(inv => inv.status === 'paid');
  const totalRevenue = paidInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  const totalTransactions = transactions.length;
  const uniquePatients = new Set(paidInvoices.map(inv => inv.patientId)).size;
  
  doc.setFontSize(14);
  doc.setTextColor(40, 40, 40);
  doc.text('Résumé Financier', 20, yPosition);
  yPosition += 10;
  
  doc.setFontSize(10);
  doc.text(`Chiffre d'affaires total: ${totalRevenue.toLocaleString('fr-FR')} €`, 20, yPosition);
  yPosition += 6;
  doc.text(`Nombre de transactions: ${totalTransactions}`, 20, yPosition);
  yPosition += 6;
  doc.text(`Patients traités: ${uniquePatients}`, 20, yPosition);
  yPosition += 6;
  doc.text(`Taux de recouvrement: ${((paidInvoices.length / invoices.length) * 100).toFixed(1)}%`, 20, yPosition);
  yPosition += 15;
  
  // Transactions table
  doc.setFontSize(14);
  doc.text('Historique des Paiements', 20, yPosition);
  yPosition += 10;
  
  const transactionData = transactions.map(transaction => {
    const invoice = invoices.find(inv => inv.id === transaction.invoiceId);
    const patient = invoice ? patients.find(p => p.id === invoice.patientId) : null;
    const practitioner = invoice ? users.find(u => u.id === invoice.practitionerId) : null;
    
    return [
      new Date(transaction.date).toLocaleDateString('fr-FR'),
      patient ? `${patient.firstName} ${patient.lastName}` : 'Patient inconnu',
      practitioner ? `${practitioner.firstName} ${practitioner.lastName}` : 'Praticien inconnu',
      `${transaction.amount.toLocaleString('fr-FR')} €`,
      transaction.method === 'card' ? 'Carte' :
      transaction.method === 'cash' ? 'Espèces' :
      transaction.method === 'transfer' ? 'Virement' :
      transaction.method === 'check' ? 'Chèque' : transaction.method,
      transaction.description
    ];
  });
  
  doc.autoTable({
    startY: yPosition,
    head: [['Date', 'Patient', 'Praticien', 'Montant', 'Méthode', 'Description']],
    body: transactionData,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [59, 130, 246] },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    margin: { left: 20, right: 20 }
  });
  
  // Performance by practitioner
  const practitionerPerformance = users
    .filter(user => user.role === 'therapist')
    .map(user => {
      const userInvoices = paidInvoices.filter(invoice => invoice.practitionerId === user.id);
      const revenue = userInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);
      return [
        `${user.firstName} ${user.lastName}`,
        userInvoices.length.toString(),
        `${revenue.toLocaleString('fr-FR')} €`
      ];
    });
  
  if (practitionerPerformance.length > 0) {
    doc.addPage();
    doc.setFontSize(14);
    doc.text('Performance par Praticien', 20, 30);
    
    doc.autoTable({
      startY: 40,
      head: [['Praticien', 'Séances', 'Chiffre d\'affaires']],
      body: practitionerPerformance,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [59, 130, 246] },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      margin: { left: 20, right: 20 }
    });
  }
  
  // Save the PDF
  const filename = `bilan_cabinet_${periodLabel.toLowerCase()}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
};

export const generateCSVReport = (
  transactions: Transaction[],
  invoices: Invoice[],
  patients: Patient[],
  users: User[],
  period: string
) => {
  const headers = [
    'Date',
    'Patient',
    'Praticien',
    'Montant (€)',
    'Méthode de paiement',
    'Type',
    'Description',
    'Statut facture'
  ];
  
  const rows = transactions.map(transaction => {
    const invoice = invoices.find(inv => inv.id === transaction.invoiceId);
    const patient = invoice ? patients.find(p => p.id === invoice.patientId) : null;
    const practitioner = invoice ? users.find(u => u.id === invoice.practitionerId) : null;
    
    return [
      new Date(transaction.date).toLocaleDateString('fr-FR'),
      patient ? `${patient.firstName} ${patient.lastName}` : 'Patient inconnu',
      practitioner ? `${practitioner.firstName} ${practitioner.lastName}` : 'Praticien inconnu',
      transaction.amount.toString(),
      transaction.method === 'card' ? 'Carte' :
      transaction.method === 'cash' ? 'Espèces' :
      transaction.method === 'transfer' ? 'Virement' :
      transaction.method === 'check' ? 'Chèque' : transaction.method,
      transaction.type === 'payment' ? 'Paiement' : 'Remboursement',
      transaction.description,
      invoice?.status === 'paid' ? 'Payée' : 
      invoice?.status === 'pending' ? 'En attente' : 
      invoice?.status === 'overdue' ? 'En retard' : 'Inconnu'
    ];
  });
  
  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  const periodLabel = period === 'day' ? 'journalier' : 
                    period === 'week' ? 'hebdomadaire' : 'mensuel';
  const filename = `transactions_${periodLabel}_${new Date().toISOString().split('T')[0]}.csv`;
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const generateInvoicePDF = (
  invoice: Invoice,
  patient: Patient,
  practitioner: User
) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;
  
  // Header
  doc.setFontSize(24);
  doc.setTextColor(59, 130, 246);
  doc.text('FACTURE', pageWidth / 2, 30, { align: 'center' });
  
  // Invoice details
  doc.setFontSize(12);
  doc.setTextColor(40, 40, 40);
  doc.text(`Facture N°: ${invoice.id}`, 20, 50);
  doc.text(`Date: ${new Date(invoice.date).toLocaleDateString('fr-FR')}`, 20, 58);
  doc.text(`Échéance: ${new Date(invoice.dueDate).toLocaleDateString('fr-FR')}`, 20, 66);
  
  // Cabinet info (mock)
  doc.text('Cabinet de Thérapie', pageWidth - 20, 50, { align: 'right' });
  doc.text('123 Rue de la Santé', pageWidth - 20, 58, { align: 'right' });
  doc.text('75001 Paris', pageWidth - 20, 66, { align: 'right' });
  doc.text('Tel: 01 23 45 67 89', pageWidth - 20, 74, { align: 'right' });
  
  // Patient info
  doc.setFontSize(14);
  doc.text('Facturé à:', 20, 90);
  doc.setFontSize(12);
  doc.text(`${patient.firstName} ${patient.lastName}`, 20, 100);
  doc.text(patient.address, 20, 108);
  doc.text(`Email: ${patient.email}`, 20, 116);
  doc.text(`Tél: ${patient.phone}`, 20, 124);
  
  // Practitioner info
  doc.text('Praticien:', 20, 140);
  doc.text(`${practitioner.firstName} ${practitioner.lastName}`, 20, 148);
  
  // Service details
  doc.autoTable({
    startY: 160,
    head: [['Description', 'Quantité', 'Prix unitaire', 'Total']],
    body: [[
      invoice.description,
      '1',
      `${invoice.amount.toLocaleString('fr-FR')} €`,
      `${invoice.amount.toLocaleString('fr-FR')} €`
    ]],
    styles: { fontSize: 12 },
    headStyles: { fillColor: [59, 130, 246] },
    margin: { left: 20, right: 20 }
  });
  
  // Total
  const finalY = (doc as any).lastAutoTable.finalY + 20;
  doc.setFontSize(14);
  doc.text(`Total à payer: ${invoice.amount.toLocaleString('fr-FR')} €`, pageWidth - 20, finalY, { align: 'right' });
  
  // Status
  const statusText = invoice.status === 'paid' ? 'PAYÉE' : 
                    invoice.status === 'pending' ? 'EN ATTENTE' : 'EN RETARD';
  const statusColor: [number, number, number] = invoice.status === 'paid' ? [34, 197, 94] : 
                    invoice.status === 'pending' ? [251, 191, 36] : [239, 68, 68];
  
  doc.setTextColor(...statusColor);
  doc.setFontSize(16);
  doc.text(statusText, pageWidth / 2, finalY + 20, { align: 'center' });
  
  // Save
  const filename = `facture_${invoice.id}_${patient.lastName.toLowerCase()}.pdf`;
  doc.save(filename);
};