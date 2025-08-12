import React, { useState } from 'react';
import { Modal } from '../../components/ui-ortho/Modal';
import { Button } from '../../components/ui-ortho/Button';
import { Input } from '../../components/ui-ortho/Input';
import  Select from "react-select";
import { mockPatients, mockUsers, Invoice } from '../../data/DataBilling';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (invoice: Omit<Invoice, 'id'>) => void;
  invoice?: Invoice;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  isOpen,
  onClose,
  onSave,
  invoice
}) => {
  const [formData, setFormData] = useState({
    patientId: invoice?.patientId || '',
    amount: invoice?.amount || 0,
    date: invoice?.date || new Date().toISOString().split('T')[0],
    status: invoice?.status || 'pending' as const,
    description: invoice?.description || '',
    dueDate: invoice?.dueDate || '',
    practitionerId: invoice?.practitionerId || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.practitionerId) {
      alert('Veuillez sélectionner un praticien.');
      return;
    }
    onSave(formData);
    onClose();
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={invoice ? 'Modifier la facture' : 'Nouvelle facture'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Patient
            </label>
            <select
              value={formData.patientId}
              onChange={(e) => handleChange('patientId', e.target.value)}
              className="form-select"
              required={true}
            >
              <option value="">Sélectionner un patient</option>
              {mockPatients.map(patient => (
                <option key={patient.id} value={patient.id}>
                  {patient.firstName} {patient.lastName}
                </option>
              ))}
            </select>
          </div> */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Patient
            </label>            
            {/* <Select
              value={formData.patientId}
              onChange={(e) => handleChange('patientId', e.target.value)}
              className="form-select"
              // required={true}
            >
              <option value="">Sélectionner un patient</option>
              {mockPatients.map(patient => (
                <option key={patient.id} value={patient.id}>
                  {patient.firstName} {patient.lastName}
                </option>
              ))}
            </Select> */}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Praticien
            </label>            
            {/* <Select
              value={formData.practitionerId}
              onChange={(e) => handleChange('practitionerId', e.target.value)}
              className="form-select"
              // required={true}
            >
              <option value="">Sélectionner un praticien</option>
              {mockPatients.map(patient => (
                <option key={patient.id} value={patient.id}>
                  {patient.firstName} {patient.lastName}
                </option>
              ))}
            </Select> */}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Montant (Dz)
            </label>
            <input
              type="number"
              value={String(formData.amount)}
              onChange={(e) => handleChange('amount', parseFloat(e.target.value))}
              required
              min="0"
              step="0.01"
              className="form-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Statut
            </label>
            {/* <Select
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value)}
            >
              <option value="pending">En attente</option>
              <option value="paid">Payée</option>
              <option value="overdue">En retard</option>
            </Select> */}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date
            </label>
            <Input
              type="date"
              value={formData.date}
              onChange={(e) => handleChange('date', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date d'échéance
            </label>
            <Input
              type="date"
              value={formData.dueDate}
              onChange={(e) => handleChange('dueDate', e.target.value)}
              required
            />
          </div>
        </div>

        {/* <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <Input
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Description de la prestation"
            required
          />
        </div> */}

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit">
            {invoice ? 'Modifier' : 'Créer'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};



// import React, { useState } from 'react';
// import { Modal } from '../../components/uiBilling/Modal';
// import { Button } from '../../components/uiBilling/Button';
// import { Input } from '../../components/uiBilling/Input';
// import { Select } from '../../components/uiBilling/Select';
// import { mockPatients, mockUsers, Invoice } from '../../data/DataBilling';

// interface InvoiceModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onSave: (invoice: Omit<Invoice, 'id'>) => void;
//   invoice?: Invoice;
// }

// export const InvoiceModal: React.FC<InvoiceModalProps> = ({
//   isOpen,
//   onClose,
//   onSave,
//   invoice
// }) => {
//   const [formData, setFormData] = useState({
//     patientId: invoice?.patientId || '',
//     amount: invoice?.amount || 0,
//     date: invoice?.date || new Date().toISOString().split('T')[0],
//     status: invoice?.status || 'pending' as const,
//     description: invoice?.description || '',
//     dueDate: invoice?.dueDate || '',
//     practitionerId: invoice?.practitionerId || ''
//   });

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!formData.practitionerId) {
//       alert('Veuillez sélectionner un praticien.');
//       return;
//     }
//     onSave(formData);
//     onClose();
//   };

//   const handleChange = (field: string, value: string | number) => {
//     setFormData(prev => ({ ...prev, [field]: value }));
//   };

//   return (
//     <Modal
//       isOpen={isOpen}
//       onClose={onClose}
//       title={invoice ? 'Modifier la facture' : 'Nouvelle facture'}
//       size="lg"
//     >
//       <form onSubmit={handleSubmit} className="space-y-4">
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           {/* <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Patient
//             </label>
//             <select
//               value={formData.patientId}
//               onChange={(e) => handleChange('patientId', e.target.value)}
//               className="form-select"
//               required={true}
//             >
//               <option value="">Sélectionner un patient</option>
//               {mockPatients.map(patient => (
//                 <option key={patient.id} value={patient.id}>
//                   {patient.firstName} {patient.lastName}
//                 </option>
//               ))}
//             </select>
//           </div> */}
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Patient
//             </label>            
//             <Select
//               value={formData.patientId}
//               onChange={(e) => handleChange('patientId', e.target.value)}
//               className="form-select"
//               // required={true}
//             >
//               <option value="">Sélectionner un patient</option>
//               {mockPatients.map(patient => (
//                 <option key={patient.id} value={patient.id}>
//                   {patient.firstName} {patient.lastName}
//                 </option>
//               ))}
//             </Select>
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Praticien
//             </label>            
//             <Select
//               value={formData.practitionerId}
//               onChange={(e) => handleChange('practitionerId', e.target.value)}
//               className="form-select"
//               // required={true}
//             >
//               <option value="">Sélectionner un praticien</option>
//               {mockPatients.map(patient => (
//                 <option key={patient.id} value={patient.id}>
//                   {patient.firstName} {patient.lastName}
//                 </option>
//               ))}
//             </Select>
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Montant (Dz)
//             </label>
//             <input
//               type="number"
//               value={String(formData.amount)}
//               onChange={(e) => handleChange('amount', parseFloat(e.target.value))}
//               required
//               min="0"
//               step="0.01"
//               className="form-input"
//             />
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Statut
//             </label>
//             <Select
//               value={formData.status}
//               onChange={(e) => handleChange('status', e.target.value)}
//             >
//               <option value="pending">En attente</option>
//               <option value="paid">Payée</option>
//               <option value="overdue">En retard</option>
//             </Select>
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Date
//             </label>
//             <Input
//               type="date"
//               value={formData.date}
//               onChange={(e) => handleChange('date', e.target.value)}
//               required
//             />
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Date d'échéance
//             </label>
//             <Input
//               type="date"
//               value={formData.dueDate}
//               onChange={(e) => handleChange('dueDate', e.target.value)}
//               required
//             />
//           </div>
//         </div>

//         {/* <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Description
//           </label>
//           <Input
//             value={formData.description}
//             onChange={(e) => handleChange('description', e.target.value)}
//             placeholder="Description de la prestation"
//             required
//           />
//         </div> */}

//         <div className="flex justify-end gap-3 pt-4">
//           <Button variant="outline" onClick={onClose}>
//             Annuler
//           </Button>
//           <Button type="submit">
//             {invoice ? 'Modifier' : 'Créer'}
//           </Button>
//         </div>
//       </form>
//     </Modal>
//   );
// };