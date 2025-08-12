import React, { useState, useMemo } from 'react';
import { Download, TrendingUp, Users, Calendar, DollarSign, FileText, Eye } from 'lucide-react';
import { Button } from '../../components/ui-ortho/Button';
import { Card } from '../../components/ui-ortho/Card';
import  Select from "react-select";
import { Table, TableHead, TableBody, TableRow, TableCell } from '../../components/ui-ortho/Table';
import { mockPatients, mockUsers, Invoice, mockTransactions, Transaction } from '../../data/DataBilling';
import { generatePDFReport, generateCSVReport } from '../../utils/exportUtils';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface CabinetReportSectionProps {
  invoices: Invoice[];
}

export const CabinetReportSection: React.FC<CabinetReportSectionProps> = ({ invoices }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [isExporting, setIsExporting] = useState(false);

  // Calculate metrics based on period
  const getDateRange = () => {
    const now = new Date();
    const start = new Date();
    
    switch (selectedPeriod) {
      case 'day':
        start.setHours(0, 0, 0, 0);
        break;
      case 'week':
        start.setDate(now.getDate() - 7);
        break;
      case 'month':
        start.setMonth(now.getMonth() - 1);
        break;
      default:
        start.setMonth(now.getMonth() - 1);
    }
    
    return { start, end: now };
  };

  const { start: dateStart, end: dateEnd } = getDateRange();

  const filteredInvoices = useMemo(() => {
    return invoices.filter(invoice => {
      const invoiceDate = new Date(invoice.date);
      return invoiceDate >= dateStart && invoiceDate <= dateEnd;
    });
  }, [invoices, dateStart, dateEnd]);

  const paidInvoices = filteredInvoices.filter(invoice => invoice.status === 'paid');
  const paidTransactions = mockTransactions.filter(transaction => {
    const transactionDate = new Date(transaction.date);
    return transactionDate >= dateStart && transactionDate <= dateEnd;
  });

  // Key metrics
  const totalRevenue = paidInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const totalInvoices = filteredInvoices.length;
  const paidInvoicesCount = paidInvoices.length;
  const paymentRate = totalInvoices > 0 ? (paidInvoicesCount / totalInvoices) * 100 : 0;

  // Revenue evolution data
  const getRevenueEvolutionData = () => {
    const labels = [];
    const data = [];
    
    if (selectedPeriod === 'day') {
      // Last 24 hours by hour
      for (let i = 23; i >= 0; i--) {
        const hour = new Date();
        hour.setHours(hour.getHours() - i, 0, 0, 0);
        labels.push(hour.getHours() + 'h');
        
        const hourRevenue = paidInvoices
          .filter(invoice => {
            const invoiceDate = new Date(invoice.date);
            return invoiceDate.getHours() === hour.getHours() &&
                   invoiceDate.toDateString() === hour.toDateString();
          })
          .reduce((sum, invoice) => sum + invoice.amount, 0);
        
        data.push(hourRevenue);
      }
    } else if (selectedPeriod === 'week') {
      // Last 7 days
      for (let i = 6; i >= 0; i--) {
        const day = new Date();
        day.setDate(day.getDate() - i);
        labels.push(day.toLocaleDateString('fr-FR', { weekday: 'short' }));
        
        const dayRevenue = paidInvoices
          .filter(invoice => {
            const invoiceDate = new Date(invoice.date);
            return invoiceDate.toDateString() === day.toDateString();
          })
          .reduce((sum, invoice) => sum + invoice.amount, 0);
        
        data.push(dayRevenue);
      }
    } else {
      // Last 30 days
      for (let i = 29; i >= 0; i--) {
        const day = new Date();
        day.setDate(day.getDate() - i);
        labels.push(day.getDate().toString());
        
        const dayRevenue = paidInvoices
          .filter(invoice => {
            const invoiceDate = new Date(invoice.date);
            return invoiceDate.toDateString() === day.toDateString();
          })
          .reduce((sum, invoice) => sum + invoice.amount, 0);
        
        data.push(dayRevenue);
      }
    }
    
    return { labels, data };
  };

  const revenueEvolution = getRevenueEvolutionData();

  // Payment methods distribution
  const paymentMethodsData = {
    labels: ['Carte', 'Espèces', 'Virement', 'Chèque'],
    datasets: [{
      data: [
        paidTransactions.filter(t => t.method === 'card').reduce((sum, t) => sum + t.amount, 0),
        paidTransactions.filter(t => t.method === 'cash').reduce((sum, t) => sum + t.amount, 0),
        paidTransactions.filter(t => t.method === 'transfer').reduce((sum, t) => sum + t.amount, 0),
        paidTransactions.filter(t => t.method === 'check').reduce((sum, t) => sum + t.amount, 0)
      ],
      backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'],
      borderWidth: 0
    }]
  };

  // Practitioner performance
  const practitionerPerformance = mockUsers
    .filter(user => user.role === 'therapist')
    .map(user => {
      const userInvoices = paidInvoices.filter(invoice => invoice.practitionerId === user.id);
      return {
        name: `${user.firstName} ${user.lastName}`,
        revenue: userInvoices.reduce((sum, invoice) => sum + invoice.amount, 0),
        sessions: userInvoices.length
      };
    });

  const practitionerData = {
    labels: practitionerPerformance.map(p => p.name),
    datasets: [{
      label: 'Chiffre d\'affaires (€)',
      data: practitionerPerformance.map(p => p.revenue),
      backgroundColor: '#3B82F6',
      borderRadius: 4
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value: any) {
            return value + ' €';
          }
        }
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
    },
  };

  const handleDownloadPDFReport = async () => {
    setIsExporting(true);
    try {
      generatePDFReport(
        filteredInvoices,
        paidTransactions,
        mockPatients,
        mockUsers,
        selectedPeriod
      );
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error);
      alert('Erreur lors de la génération du rapport PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadCSVReport = async () => {
    setIsExporting(true);
    try {
      generateCSVReport(
        paidTransactions,
        filteredInvoices,
        mockPatients,
        mockUsers,
        selectedPeriod
      );
    } catch (error) {
      console.error('Erreur lors de la génération du CSV:', error);
      alert('Erreur lors de la génération du rapport CSV');
    } finally {
      setIsExporting(false);
    }
  };

  const getPeriodLabel = () => {
    switch (selectedPeriod) {
      case 'day': return 'Aujourd\'hui';
      case 'week': return 'Cette semaine';
      case 'month': return 'Ce mois';
      default: return 'Période';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          {/* <h3 className="text-xl font-semibold text-gray-900">Bilan du cabinet</h3>
          <p className="text-gray-600">Analyse des performances et rapports financiers</p> */}
        </div>
        
        <div className="flex flex-row md:flex-row gap-4">
          {/* <Select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="w-full md:w-48"
          >
            <option value="day">Jour</option>
            <option value="week">Semaine</option>
            <option value="month">Mois</option>
          </Select> */}
          
          <Button
            variant="outline"
            onClick={handleDownloadPDFReport}
            disabled={isExporting}
            icon={<FileText size={16} />}
            className="w-full md:w-48"
          >
            {isExporting ? 'Export...' : 'Bilan PDF'}
          </Button>

          {/* <Button
            variant="outline"
            onClick={handleDownloadCSVReport}
            disabled={isExporting}
            icon={<FileSpreadsheet size={16} />}
          >
            {isExporting ? 'Export...' : 'Export CSV'}
          </Button> */}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Chiffre d'affaires</p>
              <p className="text-2xl font-bold text-gray-900">
                {totalRevenue.toLocaleString('fr-FR')} €
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-xs text-gray-500">{getPeriodLabel()}</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Factures payées</p>
              <p className="text-2xl font-bold text-gray-900">{paidInvoicesCount}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-xs text-green-600">
              {paymentRate.toFixed(1)}% taux de recouvrement
            </span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Séances réalisées</p>
              <p className="text-2xl font-bold text-gray-900">{paidInvoicesCount}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-xs text-gray-500">{getPeriodLabel()}</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Patients traités</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Set(paidInvoices.map(i => i.patientId)).size}
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <Users className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-xs text-gray-500">{getPeriodLabel()}</span>
          </div>
        </Card>
      </div>

      {/* Transactions History */}
      <Card>
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-lg font-medium text-gray-900">
              Historique des paiements - {getPeriodLabel()}
            </h4>
            <div className="flex gap-2">
              {/* <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadCSVReport}
                disabled={isExporting}
                icon={<FileSpreadsheet size={16} />}
              >
                Exporter CSV
              </Button> */}
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadPDFReport}
                disabled={isExporting}
                icon={<FileText size={16} />}
              >
                Rapport PDF
              </Button>
            </div>
          </div>

          <Table>
            <TableHead>
              <TableRow>
                <TableCell isHeader>Date</TableCell>
                <TableCell isHeader>Montant</TableCell>
                <TableCell isHeader> </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paidTransactions.map((transaction) => {
                const invoice = invoices.find(inv => inv.id === transaction.invoiceId);
                const patient = invoice ? mockPatients.find(p => p.id === invoice.patientId) : null;
                
                return (
                  <TableRow key={transaction.id}>
                    {/* Date */}
                    <TableCell>
                      {new Date(transaction.date).toLocaleDateString('fr-FR')}
                    </TableCell>
                    {/* Montant */}
                    <TableCell className="font-medium text-green-600">
                      +{transaction.amount.toLocaleString('fr-FR')} €
                    </TableCell>
                    <TableCell align="right" className="pr-4">
                      <div className="flex gap-3 justify-center">
                        { /* Voir*/}
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          icon={<Eye size={16} />} 
                          
                        />

                        {/* Télécharger */}
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          icon={<Download 
                          size={16} />}  
                          // onClick={() => handleDownloadInvoice(invoice)} 
                        />

                      </div>

                    </TableCell>
                    
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {paidTransactions.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              Aucun paiement enregistré pour cette période
            </div>
          )}
        </div>
      </Card>
      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">
              Évolution du chiffre d'affaires
            </h4>
            <div className="h-80">
              <Line
                data={{
                  labels: revenueEvolution.labels,
                  datasets: [{
                    label: 'Chiffre d\'affaires (€)',
                    data: revenueEvolution.data,
                    fill: true,
                    borderColor: '#3B82F6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.4
                  }]
                }}
                options={chartOptions}
              />
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">
              Répartition des moyens de paiement
            </h4>
            <div className="h-80">
              <Doughnut
                data={paymentMethodsData}
                options={doughnutOptions}
              />
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">
              Performance par praticien
            </h4>
            <div className="h-80">
              <Bar
                data={practitionerData}
                options={chartOptions}
              />
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">
              Détail des performances
            </h4>
            <div className="space-y-4">
              {practitionerPerformance.map((practitioner, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{practitioner.name}</p>
                    <p className="text-sm text-gray-600">{practitioner.sessions} séances</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">
                      {practitioner.revenue.toLocaleString('fr-FR')} €
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      
    </div>
  );
};


// import React, { useState, useMemo } from 'react';
// import { Download, TrendingUp, Users, Calendar, DollarSign, FileText, FileSpreadsheet } from 'lucide-react';
// import { Button } from '../../components/uiBilling/Button';
// import { Card } from '../../components/uiBilling/Card';
// import { Select } from '../../components/uiBilling/Select';
// import { Table, TableHead, TableBody, TableRow, TableCell } from '../../components/uiBilling/Table';
// import { mockPatients, mockUsers, Invoice, mockTransactions, Transaction } from '../../data/DataBilling';
// import { generatePDFReport, generateCSVReport } from '../../utils/exportUtils';
// import { Line, Bar, Doughnut } from 'react-chartjs-2';
// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   BarElement,
//   ArcElement,
//   Title,
//   Tooltip,
//   Legend,
//   Filler
// } from 'chart.js';

// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   BarElement,
//   ArcElement,
//   Title,
//   Tooltip,
//   Legend,
//   Filler
// );

// interface CabinetReportSectionProps {
//   invoices: Invoice[];
// }

// export const CabinetReportSection: React.FC<CabinetReportSectionProps> = ({ invoices }) => {
//   const [selectedPeriod, setSelectedPeriod] = useState('month');
//   const [isExporting, setIsExporting] = useState(false);

//   // Calculate metrics based on period
//   const getDateRange = () => {
//     const now = new Date();
//     const start = new Date();
    
//     switch (selectedPeriod) {
//       case 'day':
//         start.setHours(0, 0, 0, 0);
//         break;
//       case 'week':
//         start.setDate(now.getDate() - 7);
//         break;
//       case 'month':
//         start.setMonth(now.getMonth() - 1);
//         break;
//       default:
//         start.setMonth(now.getMonth() - 1);
//     }
    
//     return { start, end: now };
//   };

//   const { start: dateStart, end: dateEnd } = getDateRange();

//   const filteredInvoices = useMemo(() => {
//     return invoices.filter(invoice => {
//       const invoiceDate = new Date(invoice.date);
//       return invoiceDate >= dateStart && invoiceDate <= dateEnd;
//     });
//   }, [invoices, dateStart, dateEnd]);

//   const paidInvoices = filteredInvoices.filter(invoice => invoice.status === 'paid');
//   const paidTransactions = mockTransactions.filter(transaction => {
//     const transactionDate = new Date(transaction.date);
//     return transactionDate >= dateStart && transactionDate <= dateEnd;
//   });

//   // Key metrics
//   const totalRevenue = paidInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);
//   const totalInvoices = filteredInvoices.length;
//   const paidInvoicesCount = paidInvoices.length;
//   const paymentRate = totalInvoices > 0 ? (paidInvoicesCount / totalInvoices) * 100 : 0;

//   // Revenue evolution data
//   const getRevenueEvolutionData = () => {
//     const labels = [];
//     const data = [];
    
//     if (selectedPeriod === 'day') {
//       // Last 24 hours by hour
//       for (let i = 23; i >= 0; i--) {
//         const hour = new Date();
//         hour.setHours(hour.getHours() - i, 0, 0, 0);
//         labels.push(hour.getHours() + 'h');
        
//         const hourRevenue = paidInvoices
//           .filter(invoice => {
//             const invoiceDate = new Date(invoice.date);
//             return invoiceDate.getHours() === hour.getHours() &&
//                    invoiceDate.toDateString() === hour.toDateString();
//           })
//           .reduce((sum, invoice) => sum + invoice.amount, 0);
        
//         data.push(hourRevenue);
//       }
//     } else if (selectedPeriod === 'week') {
//       // Last 7 days
//       for (let i = 6; i >= 0; i--) {
//         const day = new Date();
//         day.setDate(day.getDate() - i);
//         labels.push(day.toLocaleDateString('fr-FR', { weekday: 'short' }));
        
//         const dayRevenue = paidInvoices
//           .filter(invoice => {
//             const invoiceDate = new Date(invoice.date);
//             return invoiceDate.toDateString() === day.toDateString();
//           })
//           .reduce((sum, invoice) => sum + invoice.amount, 0);
        
//         data.push(dayRevenue);
//       }
//     } else {
//       // Last 30 days
//       for (let i = 29; i >= 0; i--) {
//         const day = new Date();
//         day.setDate(day.getDate() - i);
//         labels.push(day.getDate().toString());
        
//         const dayRevenue = paidInvoices
//           .filter(invoice => {
//             const invoiceDate = new Date(invoice.date);
//             return invoiceDate.toDateString() === day.toDateString();
//           })
//           .reduce((sum, invoice) => sum + invoice.amount, 0);
        
//         data.push(dayRevenue);
//       }
//     }
    
//     return { labels, data };
//   };

//   const revenueEvolution = getRevenueEvolutionData();

//   // Payment methods distribution
//   const paymentMethodsData = {
//     labels: ['Carte', 'Espèces', 'Virement', 'Chèque'],
//     datasets: [{
//       data: [
//         paidTransactions.filter(t => t.method === 'card').reduce((sum, t) => sum + t.amount, 0),
//         paidTransactions.filter(t => t.method === 'cash').reduce((sum, t) => sum + t.amount, 0),
//         paidTransactions.filter(t => t.method === 'transfer').reduce((sum, t) => sum + t.amount, 0),
//         paidTransactions.filter(t => t.method === 'check').reduce((sum, t) => sum + t.amount, 0)
//       ],
//       backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'],
//       borderWidth: 0
//     }]
//   };

//   // Practitioner performance
//   const practitionerPerformance = mockUsers
//     .filter(user => user.role === 'therapist')
//     .map(user => {
//       const userInvoices = paidInvoices.filter(invoice => invoice.practitionerId === user.id);
//       return {
//         name: `${user.firstName} ${user.lastName}`,
//         revenue: userInvoices.reduce((sum, invoice) => sum + invoice.amount, 0),
//         sessions: userInvoices.length
//       };
//     });

//   const practitionerData = {
//     labels: practitionerPerformance.map(p => p.name),
//     datasets: [{
//       label: 'Chiffre d\'affaires (€)',
//       data: practitionerPerformance.map(p => p.revenue),
//       backgroundColor: '#3B82F6',
//       borderRadius: 4
//     }]
//   };

//   const chartOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         position: 'bottom' as const,
//       },
//     },
//     scales: {
//       y: {
//         beginAtZero: true,
//         ticks: {
//           callback: function(value: any) {
//             return value + ' €';
//           }
//         }
//       }
//     }
//   };

//   const doughnutOptions = {
//     responsive: true,
//     maintainAspectRatio: false,
//     plugins: {
//       legend: {
//         position: 'bottom' as const,
//       },
//     },
//   };

//   const handleDownloadPDFReport = async () => {
//     setIsExporting(true);
//     try {
//       generatePDFReport(
//         filteredInvoices,
//         paidTransactions,
//         mockPatients,
//         mockUsers,
//         selectedPeriod
//       );
//     } catch (error) {
//       console.error('Erreur lors de la génération du PDF:', error);
//       alert('Erreur lors de la génération du rapport PDF');
//     } finally {
//       setIsExporting(false);
//     }
//   };

//   const handleDownloadCSVReport = async () => {
//     setIsExporting(true);
//     try {
//       generateCSVReport(
//         paidTransactions,
//         filteredInvoices,
//         mockPatients,
//         mockUsers,
//         selectedPeriod
//       );
//     } catch (error) {
//       console.error('Erreur lors de la génération du CSV:', error);
//       alert('Erreur lors de la génération du rapport CSV');
//     } finally {
//       setIsExporting(false);
//     }
//   };

//   const getPeriodLabel = () => {
//     switch (selectedPeriod) {
//       case 'day': return 'Aujourd\'hui';
//       case 'week': return 'Cette semaine';
//       case 'month': return 'Ce mois';
//       default: return 'Période';
//     }
//   };

//   return (
//     <div className="space-y-6">
//       <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
//         <div>
//           <h3 className="text-xl font-semibold text-gray-900">Bilan du cabinet</h3>
//           <p className="text-gray-600">Analyse des performances et rapports financiers</p>
//         </div>
        
//         <div className="flex gap-2">
//           <Select
//             value={selectedPeriod}
//             onChange={(e) => setSelectedPeriod(e.target.value)}
//             className="w-32"
//           >
//             <option value="day">Jour</option>
//             <option value="week">Semaine</option>
//             <option value="month">Mois</option>
//           </Select>
          
//           <Button
//             variant="outline"
//             onClick={handleDownloadPDFReport}
//             disabled={isExporting}
//             icon={<FileText size={16} />}
//           >
//             {isExporting ? 'Export...' : 'Bilan PDF'}
//           </Button>

//           <Button
//             variant="outline"
//             onClick={handleDownloadCSVReport}
//             disabled={isExporting}
//             icon={<FileSpreadsheet size={16} />}
//           >
//             {isExporting ? 'Export...' : 'Export CSV'}
//           </Button>
//         </div>
//       </div>

//       {/* Key Metrics */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//         <Card className="p-6">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600">Chiffre d'affaires</p>
//               <p className="text-2xl font-bold text-gray-900">
//                 {totalRevenue.toLocaleString('fr-FR')} €
//               </p>
//             </div>
//             <div className="p-3 bg-blue-100 rounded-full">
//               <TrendingUp className="w-6 h-6 text-blue-600" />
//             </div>
//           </div>
//           <div className="mt-2">
//             <span className="text-xs text-gray-500">{getPeriodLabel()}</span>
//           </div>
//         </Card>

//         <Card className="p-6">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600">Factures payées</p>
//               <p className="text-2xl font-bold text-gray-900">{paidInvoicesCount}</p>
//             </div>
//             <div className="p-3 bg-green-100 rounded-full">
//               <DollarSign className="w-6 h-6 text-green-600" />
//             </div>
//           </div>
//           <div className="mt-2">
//             <span className="text-xs text-green-600">
//               {paymentRate.toFixed(1)}% taux de recouvrement
//             </span>
//           </div>
//         </Card>

//         <Card className="p-6">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600">Séances réalisées</p>
//               <p className="text-2xl font-bold text-gray-900">{paidInvoicesCount}</p>
//             </div>
//             <div className="p-3 bg-purple-100 rounded-full">
//               <Calendar className="w-6 h-6 text-purple-600" />
//             </div>
//           </div>
//           <div className="mt-2">
//             <span className="text-xs text-gray-500">{getPeriodLabel()}</span>
//           </div>
//         </Card>

//         <Card className="p-6">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600">Patients traités</p>
//               <p className="text-2xl font-bold text-gray-900">
//                 {new Set(paidInvoices.map(i => i.patientId)).size}
//               </p>
//             </div>
//             <div className="p-3 bg-orange-100 rounded-full">
//               <Users className="w-6 h-6 text-orange-600" />
//             </div>
//           </div>
//           <div className="mt-2">
//             <span className="text-xs text-gray-500">{getPeriodLabel()}</span>
//           </div>
//         </Card>
//       </div>

//       {/* Charts */}
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         <Card>
//           <div className="p-6">
//             <h4 className="text-lg font-medium text-gray-900 mb-4">
//               Évolution du chiffre d'affaires
//             </h4>
//             <div className="h-80">
//               <Line
//                 data={{
//                   labels: revenueEvolution.labels,
//                   datasets: [{
//                     label: 'Chiffre d\'affaires (€)',
//                     data: revenueEvolution.data,
//                     fill: true,
//                     borderColor: '#3B82F6',
//                     backgroundColor: 'rgba(59, 130, 246, 0.1)',
//                     tension: 0.4
//                   }]
//                 }}
//                 options={chartOptions}
//               />
//             </div>
//           </div>
//         </Card>

//         <Card>
//           <div className="p-6">
//             <h4 className="text-lg font-medium text-gray-900 mb-4">
//               Répartition des moyens de paiement
//             </h4>
//             <div className="h-80">
//               <Doughnut
//                 data={paymentMethodsData}
//                 options={doughnutOptions}
//               />
//             </div>
//           </div>
//         </Card>

//         <Card>
//           <div className="p-6">
//             <h4 className="text-lg font-medium text-gray-900 mb-4">
//               Performance par praticien
//             </h4>
//             <div className="h-80">
//               <Bar
//                 data={practitionerData}
//                 options={chartOptions}
//               />
//             </div>
//           </div>
//         </Card>

//         <Card>
//           <div className="p-6">
//             <h4 className="text-lg font-medium text-gray-900 mb-4">
//               Détail des performances
//             </h4>
//             <div className="space-y-4">
//               {practitionerPerformance.map((practitioner, index) => (
//                 <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
//                   <div>
//                     <p className="font-medium text-gray-900">{practitioner.name}</p>
//                     <p className="text-sm text-gray-600">{practitioner.sessions} séances</p>
//                   </div>
//                   <div className="text-right">
//                     <p className="font-bold text-gray-900">
//                       {practitioner.revenue.toLocaleString('fr-FR')} €
//                     </p>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </Card>
//       </div>

//       {/* Transactions History */}
//       <Card>
//         <div className="p-6">
//           <div className="flex items-center justify-between mb-6">
//             <h4 className="text-lg font-medium text-gray-900">
//               Historique des paiements - {getPeriodLabel()}
//             </h4>
//             <div className="flex gap-2">
//               <Button
//                 variant="outline"
//                 size="sm"
//                 onClick={handleDownloadCSVReport}
//                 disabled={isExporting}
//                 icon={<FileSpreadsheet size={16} />}
//               >
//                 Exporter CSV
//               </Button>
//               <Button
//                 variant="outline"
//                 size="sm"
//                 onClick={handleDownloadPDFReport}
//                 disabled={isExporting}
//                 icon={<FileText size={16} />}
//               >
//                 Rapport PDF
//               </Button>
//             </div>
//           </div>

//           <Table>
//             <TableHead>
//               <TableRow>
//                 <TableCell isHeader>Date</TableCell>
//                 <TableCell isHeader>Patient</TableCell>
//                 <TableCell isHeader>Montant</TableCell>
//                 <TableCell isHeader>Méthode</TableCell>
//               </TableRow>
//             </TableHead>
//             <TableBody>
//               {paidTransactions.map((transaction) => {
//                 const invoice = invoices.find(inv => inv.id === transaction.invoiceId);
//                 const patient = invoice ? mockPatients.find(p => p.id === invoice.patientId) : null;
                
//                 return (
//                   <TableRow key={transaction.id}>
//                     <TableCell>
//                       {new Date(transaction.date).toLocaleDateString('fr-FR')}
//                     </TableCell>
//                     <TableCell className="font-medium">
//                       {patient ? `${patient.firstName} ${patient.lastName}` : 'Patient inconnu'}
//                     </TableCell>
//                     <TableCell className="font-medium text-green-600">
//                       +{transaction.amount.toLocaleString('fr-FR')} €
//                     </TableCell>
//                     <TableCell>
//                       <span className="capitalize">
//                         {transaction.method === 'card' ? 'Carte' :
//                          transaction.method === 'cash' ? 'Espèces' :
//                          transaction.method === 'transfer' ? 'Virement' :
//                          transaction.method === 'check' ? 'Chèque' : transaction.method}
//                       </span>
//                     </TableCell>
//                   </TableRow>
//                 );
//               })}
//             </TableBody>
//           </Table>

//           {paidTransactions.length === 0 && (
//             <div className="text-center py-8 text-gray-500">
//               Aucun paiement enregistré pour cette période
//             </div>
//           )}
//         </div>
//       </Card>
//     </div>
//   );
// };