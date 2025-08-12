import React, { useState, useMemo } from 'react';
import { Search, ArrowUpDown, FileText, Plus, Download, Send, Trash2, Edit, Eye, Filter } from 'lucide-react';
import { Table, TableHead, TableBody, TableRow, TableCell } from '../../components/ui-ortho/Table';
import { Badge } from '../../components/ui-ortho/Badge';
import { Button } from '../../components/ui-ortho/Button';
import { Input } from '../../components/ui-ortho/Input';
import  Select from "react-select";
import { Card } from '../../components/ui-ortho/Card';
import { InvoiceModal } from './InvoiceModal';
import { mockPatients, mockUsers, Invoice } from '../../data/DataBilling';
import { generateInvoicePDF } from '../../utils/exportUtils';

interface InvoicesSectionProps {
  invoices: Invoice[];
  onUpdateInvoices: (invoices: Invoice[]) => void;
}

export const InvoicesSection: React.FC<InvoicesSectionProps> = ({
  invoices,
  onUpdateInvoices
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedInvoices, setSelectedInvoices] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | undefined>();

  // Filtered invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter(invoice => {
      const patient = mockPatients.find(p => p.id === invoice.patientId);
      const patientName = patient ? `${patient.firstName} ${patient.lastName}`.toLowerCase() : '';
      
      const matchesSearch = patientName.includes(searchTerm.toLowerCase()) ||
                           invoice.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [invoices, searchTerm, statusFilter]);

  const handleCreateInvoice = (invoiceData: Omit<Invoice, 'id'>) => {
    const newInvoice: Invoice = {
      ...invoiceData,
      id: Date.now().toString()
    };
    onUpdateInvoices([...invoices, newInvoice]);
  };

  const handleUpdateInvoice = (invoiceData: Omit<Invoice, 'id'>) => {
    if (!editingInvoice) return;
    
    const updatedInvoices = invoices.map(invoice =>
      invoice.id === editingInvoice.id
        ? { ...invoiceData, id: editingInvoice.id }
        : invoice
    );
    onUpdateInvoices(updatedInvoices);
    setEditingInvoice(undefined);
  };

  const handleDeleteInvoice = (invoiceId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette facture ?')) {
      onUpdateInvoices(invoices.filter(invoice => invoice.id !== invoiceId));
    }
  };

  const handleBulkDelete = () => {
    if (selectedInvoices.length === 0) return;
    if (confirm(`Êtes-vous sûr de vouloir supprimer ${selectedInvoices.length} facture(s) ?`)) {
      onUpdateInvoices(invoices.filter(invoice => !selectedInvoices.includes(invoice.id)));
      setSelectedInvoices([]);
    }
  };

  const handleDownloadInvoice = (invoice: Invoice) => {
    const patient = mockPatients.find(p => p.id === invoice.patientId);
    const practitioner = mockUsers.find(u => u.id === invoice.practitionerId);
    
    if (!patient || !practitioner) {
      alert('Erreur: Données manquantes pour générer la facture');
      return;
    }

    try {
      generateInvoicePDF(invoice, patient, practitioner);
    } catch (error) {
      console.error('Erreur lors de la génération de la facture:', error);
      alert('Erreur lors de la génération de la facture PDF');
    }
  };

  const handleSendInvoice = (invoice: Invoice) => {
    const patient = mockPatients.find(p => p.id === invoice.patientId);
    if (patient) {
      // Simulation de l'envoi par email
      alert(`Facture envoyée par email à ${patient.email}\n\nObjet: Facture N°${invoice.id}\nMontant: ${invoice.amount}€`);
    } else {
      alert('Erreur: Patient introuvable');
    }
  };

  const toggleInvoiceSelection = (invoiceId: string) => {
    setSelectedInvoices(prev =>
      prev.includes(invoiceId)
        ? prev.filter(id => id !== invoiceId)
        : [...prev, invoiceId]
    );
  };

  const toggleSelectAll = () => {
    setSelectedInvoices(
      selectedInvoices.length === filteredInvoices.length
        ? []
        : filteredInvoices.map(invoice => invoice.id)
    );
  };

  const getStatusBadge = (status: Invoice['status']) => {
    switch (status) {
      case 'paid':
        return <Badge variant="success">Payée</Badge>;
      case 'pending':
        return <Badge variant="warning">En attente</Badge>;
      case 'overdue':
        return <Badge variant="error">En retard</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          {/* <h3 className="text-xl font-semibold text-gray-900">Gestion des factures</h3>
          <p className="text-gray-600">Créer, modifier et gérer les factures</p> */}
        </div>
        
        <Button
          onClick={() => {
            setEditingInvoice(undefined);
            setIsModalOpen(true);
          }}
          icon={<Plus size={16} />}
        >
          Nouvelle facture
        </Button>
      </div>

      {/* Filters and Search */}
      <Card>
        <div className="flex flex-row md:flex-row gap-4 mb-6">
            
          {/* <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} /> */}
          <div className='w-full'>
          <Input
            placeholder="Rechercher par nom de patient ..."
            value={searchTerm}
            icon={<Search size={18} />}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="md:max-w-full"
          />
          </div>
          {/* Status Filter */}
          <div className="">
          {/* <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full md:w-48"
          >
            <option value="all">Statut</option>
            <option value="paid">Payées</option>
            <option value="pending">En attente</option>
            <option value="overdue">En retard</option>
          </Select> */}
          </div>
          {/* {selectedInvoices.length > 0 && (
            <Button
              variant="danger"
              onClick={handleBulkDelete}
              icon={<Trash2 size={16} />}
            >
              Supprimer ({selectedInvoices.length})
            </Button>
            )} */}
          {/* Selected reports actions */}
          {/* {selectedReports.length > 0 && (
            <div className="mb-4 p-4 bg-gray-50 rounded-lg flex items-center justify-between">
              <span className="text-sm text-gray-700">{selectedReports.length} rapport(s) sélectionné(s)</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" icon={<Download size={16} />} onClick={() => alert('Télécharger multiple : à implémenter')}>
                  Télécharger
                </Button>
                <Button variant="outline" size="sm" icon={<Send size={16} />} onClick={() => alert('Envoyer multiple : à implémenter')}>
                  Envoyer
                </Button>
                <Button variant="danger" size="sm" icon={<Trash2 size={16} />} onClick={() => alert('Supprimer multiple : à implémenter')}>
                  Supprimer
                </Button>
              </div>
            </div>
          )} */}
          
        </div>
      

      {/* Invoices Table */}
      
      
          <Table>
            <TableHead>
              <TableRow>
                <TableCell isHeader>
                  {/* Select All Checkbox */}
                  <input
                    type="checkbox"
                    checked={selectedInvoices.length === filteredInvoices.length && filteredInvoices.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded border-gray-300"
                  />
                </TableCell>
                <TableCell isHeader>
                  <div className="flex items-center">
                    Patient<ArrowUpDown size={16} className="ml-2 text-gray-400" />
                  </div>
                </TableCell>
                <TableCell isHeader>Date</TableCell>
                <TableCell isHeader>Échéance</TableCell>
                <TableCell isHeader>Montant</TableCell>
                <TableCell isHeader>Statut</TableCell>
                <TableCell isHeader> </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredInvoices.map((invoice) => {
                const patient = mockPatients.find(p => p.id === invoice.patientId);
                return (
                  <TableRow key={invoice.id}>
                    {/* Checkbox  */}
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={selectedInvoices.includes(invoice.id)}
                        onChange={() => toggleInvoiceSelection(invoice.id)}
                        className="rounded border-gray-300"
                      />
                    </TableCell>
                    {/* Patient Name */}
                    <TableCell className="font-medium">
                      {patient ? `${patient.firstName} ${patient.lastName}` : 'Patient inconnu'}
                    </TableCell>
                    {/* Dates */}
                    <TableCell>
                      {new Date(invoice.date).toLocaleDateString('fr-FR')}
                    </TableCell>
                    {/* Due Date */}
                    <TableCell>
                      {new Date(invoice.dueDate).toLocaleDateString('fr-FR')}
                    </TableCell>
                    {/* Montant */}
                    <TableCell className="font-medium">
                      {invoice.amount.toLocaleString('fr-FR')} €
                    </TableCell>
                    {/* Status Badge */}
                    <TableCell>
                      {getStatusBadge(invoice.status)}
                    </TableCell>
                    {/* Actions */}
                    
                    <TableCell align="right" className="pr-4">
                                      
                      <div className="flex gap-3 justify-center">
                        { /* Voir*/}
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          icon={<Eye size={16} />} 
                          
                        />
                        {/* Modifier */}
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={<Edit size={16} />}
                          
                        />
                        {/* Supprimer */}
                        <Button 
                          variant="ghost" 
                          size="sm" icon={<Trash2 
                          size={16} />} 
                          onClick={() => handleDeleteInvoice(invoice.id)} />
                        {/* Télécharger */}
                        <Button 
                          variant="ghost" 
                          size="sm" icon={<Download 
                          size={16} />}  onClick={() => handleDownloadInvoice(invoice)} />
                        {/* Envoyer */}
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          icon={<Send size={16} />} 
                          onClick={() => handleSendInvoice(invoice)}
                        />
    
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {filteredInvoices.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              Aucune facture trouvée
            </div>
          )}
        
      </Card>

      <InvoiceModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingInvoice(undefined);
        }}
        onSave={editingInvoice ? handleUpdateInvoice : handleCreateInvoice}
        invoice={editingInvoice}
      />
    </div>
  );
};




// import React, { useState, useMemo } from 'react';
// import { Search, Plus, Download, Send, Trash2, Edit, Eye, Filter } from 'lucide-react';
// import { Table, TableHead, TableBody, TableRow, TableCell } from '../../components/uiBilling/Table';
// import { Badge } from '../../components/uiBilling/Badge';
// import { Button } from '../../components/uiBilling/Button';
// import { Input } from '../../components/uiBilling/Input';
// import { Select } from '../../components/uiBilling/Select';
// import { Card } from '../../components/uiBilling/Card';
// import { InvoiceModal } from './InvoiceModal';
// import { mockPatients, mockUsers, Invoice } from '../../data/DataBilling';
// import { generateInvoicePDF } from '../../utils/exportUtils';

// interface InvoicesSectionProps {
//   invoices: Invoice[];
//   onUpdateInvoices: (invoices: Invoice[]) => void;
// }

// export const InvoicesSection: React.FC<InvoicesSectionProps> = ({
//   invoices,
//   onUpdateInvoices
// }) => {
//   const [searchTerm, setSearchTerm] = useState('');
//   const [statusFilter, setStatusFilter] = useState('all');
//   const [selectedInvoices, setSelectedInvoices] = useState<string[]>([]);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [editingInvoice, setEditingInvoice] = useState<Invoice | undefined>();

//   // Filtered invoices
//   const filteredInvoices = useMemo(() => {
//     return invoices.filter(invoice => {
//       const patient = mockPatients.find(p => p.id === invoice.patientId);
//       const patientName = patient ? `${patient.firstName} ${patient.lastName}`.toLowerCase() : '';
      
//       const matchesSearch = patientName.includes(searchTerm.toLowerCase()) ||
//                            invoice.description.toLowerCase().includes(searchTerm.toLowerCase());
      
//       const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
      
//       return matchesSearch && matchesStatus;
//     });
//   }, [invoices, searchTerm, statusFilter]);

//   const handleCreateInvoice = (invoiceData: Omit<Invoice, 'id'>) => {
//     const newInvoice: Invoice = {
//       ...invoiceData,
//       id: Date.now().toString()
//     };
//     onUpdateInvoices([...invoices, newInvoice]);
//   };

//   const handleUpdateInvoice = (invoiceData: Omit<Invoice, 'id'>) => {
//     if (!editingInvoice) return;
    
//     const updatedInvoices = invoices.map(invoice =>
//       invoice.id === editingInvoice.id
//         ? { ...invoiceData, id: editingInvoice.id }
//         : invoice
//     );
//     onUpdateInvoices(updatedInvoices);
//     setEditingInvoice(undefined);
//   };

//   const handleDeleteInvoice = (invoiceId: string) => {
//     if (confirm('Êtes-vous sûr de vouloir supprimer cette facture ?')) {
//       onUpdateInvoices(invoices.filter(invoice => invoice.id !== invoiceId));
//     }
//   };

//   const handleBulkDelete = () => {
//     if (selectedInvoices.length === 0) return;
//     if (confirm(`Êtes-vous sûr de vouloir supprimer ${selectedInvoices.length} facture(s) ?`)) {
//       onUpdateInvoices(invoices.filter(invoice => !selectedInvoices.includes(invoice.id)));
//       setSelectedInvoices([]);
//     }
//   };

//   const handleDownloadInvoice = (invoice: Invoice) => {
//     const patient = mockPatients.find(p => p.id === invoice.patientId);
//     const practitioner = mockUsers.find(u => u.id === invoice.practitionerId);
    
//     if (!patient || !practitioner) {
//       alert('Erreur: Données manquantes pour générer la facture');
//       return;
//     }

//     try {
//       generateInvoicePDF(invoice, patient, practitioner);
//     } catch (error) {
//       console.error('Erreur lors de la génération de la facture:', error);
//       alert('Erreur lors de la génération de la facture PDF');
//     }
//   };

//   const handleSendInvoice = (invoice: Invoice) => {
//     const patient = mockPatients.find(p => p.id === invoice.patientId);
//     if (patient) {
//       // Simulation de l'envoi par email
//       alert(`Facture envoyée par email à ${patient.email}\n\nObjet: Facture N°${invoice.id}\nMontant: ${invoice.amount}€`);
//     } else {
//       alert('Erreur: Patient introuvable');
//     }
//   };

//   const toggleInvoiceSelection = (invoiceId: string) => {
//     setSelectedInvoices(prev =>
//       prev.includes(invoiceId)
//         ? prev.filter(id => id !== invoiceId)
//         : [...prev, invoiceId]
//     );
//   };

//   const toggleSelectAll = () => {
//     setSelectedInvoices(
//       selectedInvoices.length === filteredInvoices.length
//         ? []
//         : filteredInvoices.map(invoice => invoice.id)
//     );
//   };

//   const getStatusBadge = (status: Invoice['status']) => {
//     switch (status) {
//       case 'paid':
//         return <Badge variant="success">Payée</Badge>;
//       case 'pending':
//         return <Badge variant="warning">En attente</Badge>;
//       case 'overdue':
//         return <Badge variant="error">En retard</Badge>;
//       default:
//         return <Badge>{status}</Badge>;
//     }
//   };

//   return (
//     <div className="space-y-6">
//       <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
//         <div>
//           <h3 className="text-xl font-semibold text-gray-900">Gestion des factures</h3>
//           <p className="text-gray-600">Créer, modifier et gérer les factures</p>
//         </div>
        
//         <Button
//           onClick={() => {
//             setEditingInvoice(undefined);
//             setIsModalOpen(true);
//           }}
//           icon={<Plus size={16} />}
//         >
//           Nouvelle facture
//         </Button>
//       </div>

//       {/* Filters and Search */}
//       <Card className="p-4">
//         <div className="flex flex-col md:flex-row gap-4">
//           <div className="flex-1">
//             <div className="relative">
//               <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
//               <Input
//                 placeholder="Rechercher par nom de patient ou description..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="pl-10"
//               />
//             </div>
//           </div>
          
//           <div className="flex gap-2">
//             <Select
//               value={statusFilter}
//               onChange={(e) => setStatusFilter(e.target.value)}
//               className="w-40"
//             >
//               <option value="all">Tous les statuts</option>
//               <option value="paid">Payées</option>
//               <option value="pending">En attente</option>
//               <option value="overdue">En retard</option>
//             </Select>
            
//             {selectedInvoices.length > 0 && (
//               <Button
//                 variant="danger"
//                 onClick={handleBulkDelete}
//                 icon={<Trash2 size={16} />}
//               >
//                 Supprimer ({selectedInvoices.length})
//               </Button>
//             )}
//           </div>
//         </div>
//       </Card>

//       {/* Invoices Table */}
//       <Card>
//         <div className="p-6">
//           <Table>
//             <TableHead>
//               <TableRow>
//                 <TableCell isHeader>
//                   <input
//                     type="checkbox"
//                     checked={selectedInvoices.length === filteredInvoices.length && filteredInvoices.length > 0}
//                     onChange={toggleSelectAll}
//                     className="rounded border-gray-300"
//                   />
//                 </TableCell>
//                 <TableCell isHeader>Patient</TableCell>
//                 <TableCell isHeader>Date</TableCell>
//                 <TableCell isHeader>Échéance</TableCell>
//                 <TableCell isHeader>Montant</TableCell>
//                 <TableCell isHeader>Statut</TableCell>
//               </TableRow>
//             </TableHead>
//             <TableBody>
//               {filteredInvoices.map((invoice) => {
//                 const patient = mockPatients.find(p => p.id === invoice.patientId);
//                 return (
//                   <TableRow key={invoice.id}>
//                     <TableCell>
//                       <input
//                         type="checkbox"
//                         checked={selectedInvoices.includes(invoice.id)}
//                         onChange={() => toggleInvoiceSelection(invoice.id)}
//                         className="rounded border-gray-300"
//                       />
//                     </TableCell>
//                     <TableCell className="font-medium">
//                       {patient ? `${patient.firstName} ${patient.lastName}` : 'Patient inconnu'}
//                     </TableCell>
//                     <TableCell>
//                       {new Date(invoice.date).toLocaleDateString('fr-FR')}
//                     </TableCell>
//                     <TableCell>
//                       {new Date(invoice.dueDate).toLocaleDateString('fr-FR')}
//                     </TableCell>
//                     <TableCell className="font-medium">
//                       {invoice.amount.toLocaleString('fr-FR')} €
//                     </TableCell>
//                     <TableCell>
//                       {getStatusBadge(invoice.status)}
//                     </TableCell>
//                     <TableCell>
//                       <div className="flex items-center gap-1">
//                         <Button
//                           variant="ghost"
//                           size="sm"
//                           onClick={() => handleDownloadInvoice(invoice)}
//                           icon={<Download size={14} />}
//                           aria-label="Télécharger PDF"
//                         ><span></span>
//                           {/** enfant vide */}
//                         </Button>
//                         <Button
//                           variant="ghost"
//                           size="sm"
//                           onClick={() => handleSendInvoice(invoice)}
//                           icon={<Send size={14} />}
//                           aria-label="Envoyer par email"
//                         ><span></span>
//                           {/** enfant vide */}
//                         </Button>
//                         <Button
//                           variant="ghost"
//                           size="sm"
//                           onClick={() => {
//                             setEditingInvoice(invoice);
//                             setIsModalOpen(true);
//                           }}
//                           icon={<Edit size={14} />}
//                           aria-label="Modifier"
//                         ><span></span>
//                         </Button>
//                           {/* enfant vide */}
//                         <Button
//                           variant="ghost"
//                           size="sm"
//                           onClick={() => handleDeleteInvoice(invoice.id)}
//                           icon={<Trash2 size={14} />}
//                           aria-label="Supprimer"
//                         >
//                           <span></span>
//                           {/* enfant vide */}
//                         </Button>
//                       </div>
//                     </TableCell>
//                   </TableRow>
//                 );
//               })}
//             </TableBody>
//           </Table>

//           {filteredInvoices.length === 0 && (
//             <div className="text-center py-8 text-gray-500">
//               Aucune facture trouvée
//             </div>
//           )}
//         </div>
//       </Card>

//       <InvoiceModal
//         isOpen={isModalOpen}
//         onClose={() => {
//           setIsModalOpen(false);
//           setEditingInvoice(undefined);
//         }}
//         onSave={editingInvoice ? handleUpdateInvoice : handleCreateInvoice}
//         invoice={editingInvoice}
//       />
//     </div>
//   );
// };