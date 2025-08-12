import React, { useEffect, useState } from 'react';
import { Search, Plus, Edit, Eye, X, Phone, Mail,ArrowUpDown, Download, Send, MoreHorizontal, Trash2 } from 'lucide-react';
import { Table, TableHead, TableBody, TableRow, TableCell } from '../../components/ui-ortho/Table';
import { Badge } from '../../components/ui-ortho/Badge';
import { Button } from '../../components/ui-ortho/Button';
import { Input } from '../../components/ui-ortho/Input';
import { Card } from '../../components/ui-ortho/Card';
import { Select } from '../../components/ui-ortho/Select';
import { useNavigate } from 'react-router-dom';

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
interface EvaluationReport {
  id: number;
  patient: Patient | null;
  created_at: string;
  statut: string;
  contenu: string | null;
  type?: string;
  // autres champs
}

const troubles = [
  'Trouble du langage',
  "Trouble de l’attention",
  'Trouble du comportement',
  'Trouble moteur',
  'Trouble sensoriel',
  'Trouble cognitif',
];
const normalizeStatus = (status: string) =>
  status.toLowerCase().replace(/[\s_]+/g, '');

const STATUS_MAP: Record<string, { label: string; variant: 'success' | 'warning' }> = {
  enattente: { label: 'En attente', variant: 'warning' },
  //encours: { label: 'En cours', variant: 'warning' },
  finalise: { label: 'Finalisé', variant: 'success' },
  finalisé: { label: 'Finalisé', variant: 'success' }, // au cas où avec accent
};

export const EvaluationReports: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [reports, setReports] = useState<EvaluationReport[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReports, setSelectedReports] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState<'bilan' | 'trimestriel'>('bilan');
  const [showModal, setShowModal] = useState(false); // modale troubles
  const [showTypeModal, setShowTypeModal] = useState(false); // modale type éval
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Charge patients une fois
  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/patients/')
      .then(res => res.json())
      .then(data => setPatients(data))
      .catch(e => {
        console.error('Erreur chargement patients', e);
        alert('Erreur chargement patients');
      });
  }, []);

  // Charge évaluations selon l'onglet
  useEffect(() => {
    setLoading(true);
    const url =
      activeTab === 'bilan'
        ? 'http://127.0.0.1:8000/api/evaluations/evaluations-initiales/'
        : 'http://127.0.0.1:8000/api/evaluations/evaluations-trimestrielles/';
  
    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (activeTab === 'bilan') {
          // ici patient est un ID, on remplace par l'objet complet
          const normalized = data.map((ev: any) => {
            const patientObj = patients.find(p => p.id === ev.patient) || null;
            return {
              id: ev.id,
              patient: patientObj,
              created_at: ev.created_at,
              statut: ev.statut,
              contenu: ev.contenu || ev.contenu_lettre || '-',
              type: ev.type,
            };
          });
          setReports(normalized);
        } else {
          // Évaluations trimestrielles patient est déjà un objet complet
          const normalized = data.map((ev: any) => ({
            id: ev.id,
            patient: ev.patient ?? null,
            created_at: ev.created_at,
            statut: ev.statut,
            contenu: ev.contenu || ev.contenu_lettre || '-',
            type: ev.type,
          }));
          setReports(normalized);
        }
        setSelectedReports([]);
      })
      .catch(e => {
        console.error('Erreur chargement évaluations', e);
        alert('Erreur chargement évaluations');
      })
      .finally(() => setLoading(false));
  }, [activeTab, patients]);
  
  // Recherche filtrée
  const filteredReports = reports.filter(report => {
    const patientName = report.patient ? `${report.patient.prenom} ${report.patient.nom}`.toLowerCase() : '';
    return patientName.includes(searchTerm.toLowerCase());
  });

  // Sélection tactile
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedReports(filteredReports.map(r => r.id));
    } else {
      setSelectedReports([]);
    }
  };

  const handleSelectReport = (id: number) => {
    setSelectedReports(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleDeleteReport = (id: number) => {
    if (window.confirm('Êtes-vous sûr de supprimer ce rapport ?')) {
      setReports(prev => prev.filter(r => r.id !== id));
      setSelectedReports(prev => prev.filter(sid => sid !== id));
    }
  };

  const handleDeleteSelected = () => {
    if (window.confirm(`Êtes-vous sûr de supprimer ${selectedReports.length} rapport(s) ?`)) {
      setReports(prev => prev.filter(r => !selectedReports.includes(r.id)));
      setSelectedReports([]);
    }
  };

  const formatDate = (isoDate: string) => {
    if (!isoDate) return '';
    return new Date(isoDate).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  // Modale trouble sélectionné
  const handleTroubleSelect = (trouble: string) => {
    setShowModal(false);
    navigate('/dashboard/EvaluationRepport/add', { state: { trouble } });
  };

  const tabs = [
    { id: 'bilan', label: 'Bilan initial' },
    { id: 'trimestriel', label: 'Évaluation trimestrielle' },
  ];
  const handleViewEvaluation = (report: EvaluationReport) => {
    navigate(`/dashboard/evaluation/report-detail`, { state: { report } });
  };
  
  return (
    <div className="space-y-6 mt-16">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2 ">Gestion des évaluations</h3>
          <p className="text-gray-600">Créer, modifier et gérer les évaluations de vos patients</p>
        </div>

        <Button variant="primary" icon={<Plus size={18} />} onClick={() => setShowTypeModal(true)}>
          Nouvelle évaluation
        </Button>
      </div>

      {/* Modale choix type d'évaluation */}
      {showTypeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium">Nouvelle évaluation</h3>
                <Button
                  variant="ghost" 
                  size="sm" 
                  icon={<X size={18} />} 
                  onClick={() => setShowTypeModal(false)}
                  aria-label="Fermer la modale"
                />
              </div>

              <div className="space-y-4">
                    <p className="text-gray-600">Choisissez le type d'évaluation</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-left"
                      onClick={() => {
                        setShowTypeModal(false);
                        navigate('/dashboard/evaluation/add-initial');
                      }}
                    >
                      <h4 className="font-medium text-gray-900 mb-2"> Évaluation initiale </h4>
                      <p className="text-sm text-gray-600">Description</p>
                    </button>
                    <button
                      className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-left"
                      onClick={() => {
                        setShowTypeModal(false);
                        navigate('/dashboard/reports/evaluation/add');
                      }}
                    >
                      <h4 className="font-medium text-gray-900 mb-2">Évaluation trimestrielle </h4>
                      <p className="text-sm text-gray-600">Description</p>
                    </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modale troubles */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-xl relative">
            <h3 className="text-xl font-bold mb-4 text-center">Choisissez le type de trouble</h3>
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              aria-label="Fermer la modale"
            >
              ✕
            </button>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {troubles.map((trouble, idx) => (
                <button
                  key={idx}
                  onClick={() => handleTroubleSelect(trouble)}
                  className="bg-blue-100 hover:bg-blue-200 text-blue-800 font-medium rounded-lg px-4 py-2 text-sm"
                >
                  {trouble}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modale troubles */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-xl relative">
            <h3 className="text-xl font-bold mb-4 text-center">Choisissez le type de trouble</h3>
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              aria-label="Fermer la modale"
            >
              ✕
            </button>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {troubles.map((trouble, idx) => (
                <button
                  key={idx}
                  onClick={() => handleTroubleSelect(trouble)}
                  className="bg-blue-100 hover:bg-blue-200 text-blue-800 font-medium rounded-lg px-4 py-2 text-sm"
                >
                  {trouble}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <Card>
        <div className="flex border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as 'bilan' | 'trimestriel');
                setSelectedReports([]);
              }}
              className={`px-4 py-2 -mb-px border-b-2 font-medium border-blue-600 text-blue-600 ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
          </nav>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          {/* Search input */}
          <Input
            placeholder="Rechercher une évaluation..."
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

        {selectedReports.length > 0 && (
          <div className="mb-4 p-4 bg-gray-50 rounded-lg flex items-center justify-between">
            <span className="text-sm text-gray-700">{selectedReports.length} rapport(s) sélectionné(s)</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" icon={<Download size={16} />}>
                Télécharger
              </Button>
              <Button variant="outline" size="sm" icon={<Send size={16} />}>
                Envoyer
              </Button>
              <Button variant="danger" size="sm" icon={<Trash2 size={16} />} onClick={handleDeleteSelected}>
                Supprimer
              </Button>
            </div>
          </div>
        )}

        {loading ? (
          <p>Chargement des évaluations...</p>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell isHeader>
                  <input
                    type="checkbox"
                    checked={filteredReports.length > 0 && selectedReports.length === filteredReports.length}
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
                <TableCell isHeader>Contact</TableCell>
                <TableCell isHeader>Statut</TableCell>
                <TableCell isHeader align="right"> </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredReports.length === 0 ? (
                <TableRow>
                  <td colSpan={6} className="text-center py-8 text-gray-500">
                    Aucune évaluation trouvée
                  </td>
                </TableRow>
              ) : (
                filteredReports.map(report => (
                  <TableRow key={report.id} isClickable>
                    {/* Checkbox */}
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={selectedReports.includes(report.id)}
                        onChange={() => handleSelectReport(report.id)}
                        onClick={e => e.stopPropagation()}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </TableCell>
                    {/* Date */}
                    <TableCell>{formatDate(report.created_at)}</TableCell>
                    
                    {/* Patient Name */}
                    <TableCell>
                      <div className="font-medium text-blue-600">{report.patient?.nom.toUpperCase()}{report.patient?.prenom}</div>
                      <div className="text-xs text-gray-500">Né(e) le {report.patient?.date_naissance}</div>
                    </TableCell>
                    {/* Contacts */}
                    <TableCell>
                      <div className="flex flex-col space-y-1">
                        <div className="flex items-center text-sm"><Phone size={14} className="mr-2" />{report.patient?.telephone}</div>
                        <div className="flex items-center text-sm"><Mail size={14} className="mr-2" />{report.patient?.email}</div>
                      </div>
                    </TableCell>
                    

                    {/* Statut */}
                    <TableCell>
                      {(() => {
                        const statusKey = report.statut ? normalizeStatus(report.statut) : '';
                        const statusInfo = STATUS_MAP[statusKey] || { label: report.statut || '-', variant: 'warning' };
                        return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
                      })()}
                    </TableCell>
                    
                    <TableCell align="right" className="pr-4">
                      <div className="flex gap-3 justify-center">
                        { /* Voir*/}
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          icon={<Eye size={16} />} 
                          onClick={() => handleViewEvaluation(report)}
                        />
                        {/* Modifier */}
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={<Edit size={16} />}
                          // onClick={() => handleEditRecord(p.id)}
                        />
                        {/* Supprimer */}
                        <Button 
                          variant="ghost" 
                          size="sm" icon={<Trash2 
                          size={16} />} 
                          // onClick={() => handleDeleteDossier(p.id)}
                        />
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
                ))
              )}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
};

export default EvaluationReports;