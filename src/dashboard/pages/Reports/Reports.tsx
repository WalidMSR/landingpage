import React, { useState, useEffect } from 'react';
import { FileText, Plus, Search, Phone, Edit, Mail, Pencil, ArrowUpDown, Download, Send, Trash2, X, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom'; // ajout de useNavigate
import { Card } from '../../components/ui-ortho/Card';
import { Table, TableHead, TableBody, TableRow, TableCell } from '../../components/ui-ortho/Table';
import { Badge } from '../../components/ui-ortho/Badge';
import { Button } from '../../components/ui-ortho/Button';
import { Input } from '../../components/ui-ortho/Input';
import { Select } from '../../components/ui-ortho/Select';
import apiClient from '../../services/api';

type ReportType = 'session' | 'standard' | 'diagnostic';
type ReportStatus = 'draft' | 'completed';

interface Patient {
  id: string;
  prenom: string;
  nom: string;
  email?: string;
  telephone: string;
  date_naissance: string;
  gender: 'male' | 'female' | 'other';
  address?: string;
  notes?: string;
  lastVisit?: string;
  nextAppointment?: string;
  trouble?: string;
  creationDate?: string; 
}

interface Report {
  id: number;
  patient: Patient;
  created_by: string;
  type: string;
  status: string;
  date: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

interface ReportTemplate {
  id: string;
  name: string;
  type: ReportType;
  description: string;
  fields: Array<{
    name: string;
    label: string;
    type: 'text' | 'textarea' | 'select' | 'date';
    required: boolean;
    options?: string[];
  }>;
}

const reportTemplates: ReportTemplate[] = [
  {
    id: 'session-template',
    name: 'Rapport de séance',
    type: 'session',
    description: "Rapport détaillé d'une séance d'orthophonie",
    fields: [
      { name: 'patient', label: 'Patient', type: 'select', required: true },
      { name: 'date', label: 'Date de la séance', type: 'date', required: true },
      { name: 'duration', label: 'Durée (minutes)', type: 'text', required: true },
      { name: 'objectives', label: 'Objectifs de la séance', type: 'textarea', required: true },
      { name: 'activities', label: 'Activités réalisées', type: 'textarea', required: true },
      { name: 'progress', label: 'Progrès observés', type: 'textarea', required: true },
      { name: 'homework', label: 'Exercices à domicile', type: 'textarea', required: false },
      { name: 'nextSession', label: 'Prochaine séance', type: 'textarea', required: false },
      { name: 'notes', label: 'Notes supplémentaires', type: 'textarea', required: false },
      {
        name: 'subType',
        label: 'Sous-type de séance',
        type: 'select',
        required: false,
        options: ['Bilan initial', 'Suivi', 'Rééducation']
      }
    ]
  },
  {
    id: 'standard-template',
    name: 'Rapport standard',
    type: 'standard',
    description: 'Rapport général pour suivi médical',
    fields: [
      { name: 'patient', label: 'Patient', type: 'select', required: true },
      { name: 'date', label: 'Date', type: 'date', required: true },
      {
        name: 'type',
        label: 'Type de consultation',
        type: 'select',
        required: true,
        options: ['Suivi', 'Contrôle', 'Bilan']
      },
      { name: 'observations', label: 'Observations cliniques', type: 'textarea', required: true },
      { name: 'evolution', label: 'Évolution', type: 'textarea', required: true },
      { name: 'treatment', label: 'Traitement', type: 'textarea', required: false },
      { name: 'followup', label: 'Suivi prévu', type: 'textarea', required: false },
      {
        name: 'subType',
        label: 'Sous-type de suivi',
        type: 'select',
        required: false,
        options: ['Bilan initial', 'Suivi trimestriel', 'Suivi annuel']
      }
    ]
  },
  {
    id: 'diagnostic-template',
    name: 'Rapport diagnostique',
    type: 'diagnostic',
    description: 'Rapport spécialisé pour établir un diagnostic',
    fields: [
      { name: 'patient', label: 'Patient', type: 'select', required: true },
      { name: 'date', label: 'Date du diagnostic', type: 'date', required: true },
      { name: 'symptoms', label: 'Symptômes observés', type: 'textarea', required: true },
      { name: 'assessment', label: 'Évaluation clinique', type: 'textarea', required: true },
      { name: 'differential', label: 'Diagnostic différentiel', type: 'textarea', required: true },
      { name: 'conclusion', label: 'Conclusion diagnostique', type: 'textarea', required: true },
      { name: 'prognosis', label: 'Pronostic', type: 'textarea', required: false },
      { name: 'referral', label: 'Orientation', type: 'textarea', required: false },
      {
        name: 'subType',
        label: 'Sous-type de diagnostic',
        type: 'select',
        required: false,
        options: ['Bégaiement développemental', 'Trouble de la voix', 'Dysphagie']
      }
    ]
  }
];

export const Reports: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ReportType>('session');
  const [showNewReportModal, setShowNewReportModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReports, setSelectedReports] = useState<string[]>([]);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingReport, setViewingReport] = useState<Report | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const navigate = useNavigate(); // <-- Added here

  useEffect(() => {
    apiClient('/patients/')
      // .then(res => res.json())
      .then(res => setPatients(res.data))
      .catch(err => console.error('Erreur chargement patients:', err));
  }, []);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/rapports/reports/')
      .then(res => res.json())
      .then(data => setReports(data))
      .catch(err => console.error('Erreur chargement rapports:', err));
  }, []);

  const tabs = [
    { id: 'session', label: 'Séances', count: reports.filter(r => r.type === 'session').length },
    { id: 'standard', label: 'Standards', count: reports.filter(r => r.type === 'standard').length },
    { id: 'diagnostic', label: 'Diagnostics', count: reports.filter(r => r.type === 'diagnostic').length }
  ];

  const filteredReports = reports.filter(report => {
    const patient = patients.find(p => p.id === report.patient.id);
    const searchString = `${patient?.nom} ${patient?.prenom} ${report.title || ''}`.toLowerCase();
    const matchesSearch = searchString.includes(searchTerm.toLowerCase());
    const matchesTab = report.type === activeTab;
    const matchesType = !typeFilter || report.type === typeFilter;
    const matchesStatus = !statusFilter || report.status === statusFilter;
    return matchesSearch && matchesTab && matchesType && matchesStatus;
  });

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedReports(filteredReports.map(report => report.id.toString()));
    } else {
      setSelectedReports([]);
    }
  };

  const handleSelectReport = (reportId: string) => {
    setSelectedReports(prev => {
      if (prev.includes(reportId)) {
        return prev.filter(id => id !== reportId);
      } else {
        return [...prev, reportId];
      }
    });
  };

  const handleNewReport = () => {
    setShowNewReportModal(true);
    setSelectedTemplate(null);
    setFormData({});
  };

  // MODIF : redirection plutôt que formulaire dans modale
  const handleTemplateSelect = (templateId: string) => {
    setShowNewReportModal(false);
    switch (templateId) {
      case 'session-template':
        navigate('/dashboard/reports/session/add');
        break;
      case 'standard-template':
        navigate('/dashboard/reports/standard/add');
        break;
      case 'diagnostic-template':
        navigate('/dashboard/reports/diagnostic/add');
        break;
      default:
        alert('Type de rapport inconnu');
    }
  };

  // Gardez handleFormSubmit et autres comme vous l'avez, ils ne seront pas déclenchés ici car formulaire hors modale

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTemplate) return;

    const content = Object.entries(formData)
      .filter(([key]) => key !== 'patient' && key !== 'date')
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n');

    const getPatientNameFromId = (patientId: string | number) => {
      const patient = patients.find(p => p.id.toString() === patientId);
      return patient ? `${patient.nom} ${patient.prenom}` : 'Patient inconnu';
    };

    const newReportPayload = {
      patient_id: formData.patient,
      type: selectedTemplate.type,
      date: formData.date || new Date().toISOString().split('T')[0],
      content,
      status: 'draft',
      title: `${selectedTemplate.name} - ${getPatientNameFromId(formData.patient)}`
    };

    fetch('http://127.0.0.1:8000/api/rapports/reports/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newReportPayload),
    })
      .then(async res => {
        const text = await res.text();
        if (!res.ok) {
          throw new Error(`Erreur HTTP ${res.status}: ${text}`);
        }
        try {
          return JSON.parse(text);
        } catch {
          throw new Error('Réponse du serveur non JSON');
        }
      })
      .then(createdReport => {
        setReports(prev => [createdReport, ...prev]);
        setShowNewReportModal(false);
        setSelectedTemplate(null);
        setFormData({});
      })
      .catch(err => alert(`Erreur création rapport: ${err.message}`));
  };

  // ... Gardez vos fonctions handleDeleteReport, handleDeleteSelected, handleViewReport,
  // handleDownloadReport, handleSendReport, handleBulkDownload, handleBulkSend comme avant ...

  const getPatientName = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    return patient ? `${patient.nom} ${patient.prenom}` : 'Patient inconnu';
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });

  const getReportTypeBadge = (type: string) => {
    switch (type) {
      case 'session':
        return <Badge variant="primary">Séance</Badge>;
      case 'standard':
        return <Badge variant="info">Standard</Badge>;
      case 'diagnostic':
        return <Badge variant="warning">Diagnostic</Badge>;
      default:
        return <Badge>Autre</Badge>;
    }
  };

  const renderFormField = (field: ReportTemplate['fields'][0]) => {
    const value = formData[field.name] || '';

    switch (field.type) {
      case 'select':
        if (field.name === 'patient') {
          return (
            <Select
              key={field.name}
              label={field.label}
              options={patients.map(p => ({ value: p.id, label: `${p.nom} ${p.prenom}` }))}
              value={value}
              onChange={val => setFormData(prev => ({ ...prev, [field.name]: val }))}
              required={field.required}
              fullWidth
            />
          );
        } else if (field.options) {
          return (
            <Select
              key={field.name}
              label={field.label}
              options={field.options.map(opt => ({ value: opt, label: opt }))}
              value={value}
              onChange={val => setFormData(prev => ({ ...prev, [field.name]: val }))}
              required={field.required}
              fullWidth
            />
          );
        }
        break;
      case 'textarea':
        return (
          <div key={field.name} className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </label>
            <textarea
              rows={4}
              value={value}
              onChange={e => setFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border px-3 py-2"
              required={field.required}
            />
          </div>
        );
      case 'date':
        return (
          <Input
            key={field.name}
            label={field.label}
            type="date"
            value={value}
            onChange={e => setFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
            required={field.required}
            fullWidth
          />
        );
      default:
        return (
          <Input
            key={field.name}
            label={field.label}
            value={value}
            onChange={e => setFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
            required={field.required}
            fullWidth
          />
        );
    }
  };

  return (
    <div className="space-y-6 mt-16">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Gestion des rapport</h3>
          <p className="text-gray-600">Créer, modifier et gérer les rapports de vos patients</p>
        </div>

        <Button variant="primary" icon={<Plus size={18} />} onClick={handleNewReport}>
          Nouveau rapport
        </Button>
      </div>

      <Card>
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ReportType)}
                className={`px-4 py-2 -mb-px border-b-2 font-medium border-blue-600 text-blue-600 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
                {/* <span className="ml-2 bg-gray-100 text-gray-900 py-0.5 px-2.5 rounded-full text-xs">{tab.count}</span> */}
              </button>
            ))}
          </nav>
        </div>

        {/* Search and filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          {/* Search input */}
          <Input
            placeholder="Rechercher un rapport..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            icon={<Search size={18} />}
            fullWidth
            className="md:max-w-full"
          />

          {/* Type filter */}
          <Select
            placeholder="Statut"
            options={[
              { value: 'draft', label: 'Brouillon' },
              { value: 'completed', label: 'Finalisé' }
            ]}
            // value={statusFilter}
            // onChange={setStatusFilter}
            className="w-full md:w-48"
          />
        </div>

        {/* Selected reports actions */}
        {selectedReports.length > 0 && (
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
        )}

        {/* Report table */}
        <Table>
          <TableHead>
            <TableRow>
              <TableCell isHeader>
                <input
                  type="checkbox"
                  checked={selectedReports.length === filteredReports.length && filteredReports.length > 0}
                  onChange={handleSelectAll}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              </TableCell>
              <TableCell isHeader>Date</TableCell>
              <TableCell isHeader>
                <div className="flex items-center">
                  Patient<ArrowUpDown size={16} className="ml-2 text-gray-400" />
                </div>
              </TableCell>
              <TableCell isHeader>Contacts</TableCell>
              <TableCell isHeader>Statut</TableCell>
              <TableCell isHeader align="right"> </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredReports.map(report => (
              <TableRow key={report.id}>
                {/* Checkbox */}
                <TableCell>
                  <input
                    type="checkbox"
                    checked={selectedReports.includes(report.id.toString())}
                    onChange={() => handleSelectReport(report.id.toString())}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </TableCell>
                {/* Date */}
                <TableCell>{formatDate(report.date)}</TableCell>
                
                {/* Patient Name */}
                  <TableCell>
                    <div className="font-medium text-blue-600">{getPatientName(report.patient.id)}</div>
                    <div className="text-xs text-gray-500">Né(e) le {formatDate(report.patient.date_naissance)}</div>
                  </TableCell>
                {/* Contacts */}
                <TableCell>
                  <div className="flex flex-col space-y-1">
                    <div className="flex items-center text-sm"><Phone size={14} className="mr-2" />{report.patient.telephone}</div>
                    <div className="flex items-center text-sm"><Mail size={14} className="mr-2" />{report.patient.email}</div>
                  </div>
                </TableCell>

                {/* Statut */}
                <TableCell>
                  {report.status === 'completed' ? (
                    <Badge variant="success">Finalisé</Badge>
                  ) : (
                    <Badge variant="warning">Brouillon</Badge>
                  )}
                </TableCell>
                {/* Actions */}
                <TableCell align="right" className="pr-4">
                  
                  <div className="flex gap-3 justify-center">
                    { /* Voir*/}
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      icon={<Eye size={16} />} 
                      onClick={() => handleViewPatient(p.id)}
                    />
                    {/* Modifier */}
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Edit size={16} />}
                      onClick={() => handleEditRecord(p.id)}
                    />
                    {/* Supprimer */}
                    <Button 
                      variant="ghost" 
                      size="sm" icon={<Trash2 
                      size={16} />} 
                      onClick={() => handleDeleteDossier(p.id)} />
                    {/* Télécharger */}
                    <Button 
                      variant="ghost" 
                      size="sm" icon={<Download 
                      size={16} />}  />
                    {/* Envoyer */}
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      icon={<Send size={16} />} 
                    />

                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filteredReports.length === 0 && (
              <TableRow>
                <td colSpan={7} className="text-center py-8 text-gray-500">
                  Aucun rapport trouvé
                </td>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* View Report Modal */}
      {showViewModal && viewingReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-medium">{viewingReport.title || 'Rapport'}</h3>
                  <p className="text-sm text-gray-500">
                    {getPatientName(viewingReport.patient.id)} - {formatDate(viewingReport.date)}
                  </p>
                </div>
                <Button variant="ghost" size="sm" icon={<X size={18} />} onClick={() => setShowViewModal(false)} />
              </div>

              <div className="space-y-4">
                <div className="flex gap-2">
                  {getReportTypeBadge(viewingReport.type)}
                  {viewingReport.status === 'completed' ? (
                    <Badge variant="success">Finalisé</Badge>
                  ) : (
                    <Badge variant="warning">Brouillon</Badge>
                  )}
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <pre className="whitespace-pre-wrap text-sm text-gray-700">{viewingReport.content}</pre>
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-6 border-t mt-6">
                <Button variant="outline" icon={<Send size={16} />} > {/* onClick={() => handleSendReport(viewingReport)} */}
                  Envoyer
                </Button>
                <Button variant="outline" icon={<Download size={16} />} > {/* onClick={() => handleDownloadReport(viewingReport)} */}
                  Télécharger
                </Button>
                <Button variant="primary" onClick={() => setShowViewModal(false)}>
                  Fermer
                </Button>
              </div>
            </div>
          </div>
        
      )}

      {/* New Report Modal (seulement choix du type, redirige sur page dédiée) */}
      {showNewReportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium">{selectedTemplate ? `Nouveau ${selectedTemplate.name}` : 'Nouveau rapport'}</h3>
                <Button variant="ghost" size="sm" icon={<X size={18} />} onClick={() => setShowNewReportModal(false)} />
              </div>

              {!selectedTemplate ? (
                <div className="space-y-4">
                  <p className="text-gray-600">Choisissez le type de rapport à créer :</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {reportTemplates.map(template => (
                      <button
                        key={template.id}
                        onClick={() => handleTemplateSelect(template.id)} // modifié : redirection ici
                        className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-left"
                      >
                        <h4 className="font-medium text-gray-900 mb-2">{template.name}</h4>
                        <p className="text-sm text-gray-600">{template.description}</p>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                // Optionnel: si vous voulez pouvoir revenir l’état selectedTemplate, sinon supprimez ce bloc
                <form onSubmit={handleFormSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedTemplate.fields.map(renderFormField)}
                  </div>

                  <div className="flex justify-end space-x-2 pt-6 border-t">
                    <Button variant="outline" onClick={() => setSelectedTemplate(null)}>
                      Retour
                    </Button>
                    <Button variant="outline" onClick={() => setShowNewReportModal(false)}>
                      Annuler
                    </Button>
                    <Button variant="primary" type="submit">
                      Créer le rapport
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
