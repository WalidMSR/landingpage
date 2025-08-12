import React, { useState, useEffect } from 'react';
import {
  Eye, Search, Plus, Edit, Download, Send, Trash2, ArrowUpDown, Phone, Mail
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { Table, TableHead, TableBody, TableRow, TableCell } from '../../components/ui-ortho/Table';
import { Button } from '../../components/ui-ortho/Button';
import { Input } from '../../components/ui-ortho/Input';
import { Select } from '../../components/ui-ortho/Select';
import { Card } from '../../components/ui-ortho/Card';

import { medicalRecordsService, MedicalRecord } from '../../services/medicalRecordsService';

export const PatientsList: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [troubleFilter, setTroubleFilter] = useState('all');
  const [selectedPatients, setSelectedPatients] = useState<string[]>([]); // id dossier est string
  const [dossiers, setDossiers] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const navigate = useNavigate();

  const troubles = [
    "Dyslexie", "Dysphasie", "Dyscalculie", "Dysgraphie",
    "Trouble de l’attention", "Bégaiement", "Trouble du spectre autistique",
    "Trouble de la déglutition", "Retard de langage", "Retard de parole", "Trouble pragmatique"
  ];

  // Mappe 'M'/'F' backend vers 'male'/'female'/ 'other'
  const mapSexe = (sexe: string): 'male' | 'female' | 'other' => {
    switch (sexe?.toUpperCase()) {
      case 'M': return 'male';
      case 'F': return 'female';
      default: return 'other';
    }
  };

  // Chargement initial des dossiers
  useEffect(() => {
    console.log('Fetching dossiers');
    const fetchDossiers = async () => {
      setLoading(true);
      try {
        const data = await medicalRecordsService.getMedicalRecords();
        setDossiers(data);
        setError(null);
      } catch (err: any) {
        setError('Erreur lors du chargement des dossiers médicaux.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDossiers();
  }, []);

  // Filtrage des dossiers
  const filteredDossiers = dossiers.filter(dossier => {
    const lowerSearch = searchTerm.toLowerCase();

    // Sécurisation valeurs patient
    const prenom = dossier.patient?.prenom ?? '';
    const nom = dossier.patient?.nom ?? '';
    const email = dossier.patient?.email ?? '';
    const telephone = dossier.patient?.telephone ?? '';

    const matchesSearch =
      prenom.toLowerCase().includes(lowerSearch) ||
      nom.toLowerCase().includes(lowerSearch) ||
      email.toLowerCase().includes(lowerSearch) ||
      telephone.includes(searchTerm);

    const filterTrouble = troubleFilter.trim().toLowerCase();
    const troublesNormalized = (dossier.liste_troubles ?? []).map(t => t.toLowerCase());

    const matchesTrouble = filterTrouble === 'all' || troublesNormalized.includes(filterTrouble);

    return matchesSearch && matchesTrouble;
  });

  // Gestion sélection multiple
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedPatients(e.target.checked ? filteredDossiers.map(d => d.id) : []);
  };

  const handleSelectPatient = (id: string) => {
    setSelectedPatients(prev =>
      prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]
    );
  };

  // Suppression dossier unique
  const handleDeleteDossier = async (id: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce dossier médical ?')) return;

    try {
      await medicalRecordsService.deleteMedicalRecord(id);
      setDossiers(prev => prev.filter(d => d.id !== id));
      setSelectedPatients(prev => prev.filter(pid => pid !== id));
      setSuccessMessage('Dossier médical supprimé avec succès.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      console.error('Erreur lors de la suppression du dossier médical:', error);
      alert('Impossible de supprimer le dossier médical. Veuillez réessayer plus tard.');
    }
  };

  // Suppression multiple
  const handleDeleteSelected = () => {
    if (!window.confirm(`Supprimer ${selectedPatients.length} dossier(s) ?`)) return;
    setDossiers(prev => prev.filter(d => !selectedPatients.includes(d.id)));
    setSelectedPatients([]);
  };

  // Formattage date
  const formatDate = (date?: string | null) => {
    if (!date) return '-';
    try {
      return new Date(date).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return '-';
    }
  };

  // Navigation détail
  const handleViewPatient = (id: string) => {
    navigate(`/dashboard/patients-list/${id}`);
  };
  console.log('Dossiers disponibles:', dossiers);
  // Navigation modification, envoi du dossier complet
  const handleEditRecord = (id: string) => {
    
    const dossier = dossiers.find(d => d.id === id);
    if (!dossier) {
      alert('Dossier introuvable pour la modification');
      return;
    }
    navigate(`/dashboard/patients-list/add/`, { state: { dossier } });

  };

  if (loading) return <div>Chargement des dossiers médicaux...</div>;
  if (error) return <div className="text-red-600">{error}</div>;

  return (
    <div className="space-y-6 mt-16">
      {successMessage && (
        <div className="p-3 mb-4 text-green-800 bg-green-100 rounded">{successMessage}</div>
      )}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Gestion des Dossiers médicaux</h3>
          <p className="text-gray-600">Créer, modifier et gérer le dossier médical de vos patients</p>
        </div>

        <Button
          variant="primary"
          icon={<Plus size={18} />}
          onClick={() => navigate('/dashboard/patients-list/add')}
          
        >  

          Nouveau Dossier
        </Button>
      </div>

      <Card className="w-full">
        <div className="flex flex-col md:flex-row gap-2 mb-6">
          <Input
            placeholder="Rechercher un patient..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            icon={<Search size={18} />}
            fullWidth
            className="md:max-w-full"
          />

          <Select
            options={[{ value: 'all', label: 'Trouble' }, ...troubles.map(t => ({ value: t, label: t }))]}
            fullWidth
            value={troubleFilter}
            onChange={setTroubleFilter}
            className="w-full md:w-48"
          />
        </div>

        {selectedPatients.length > 0 && (
          <div className="mb-4 p-4 bg-gray-50 rounded flex justify-between items-center">
            <span>{selectedPatients.length} dossier(s) sélectionné(s)</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" icon={<Send size={16} />}>Envoyer</Button>
              <Button variant="danger" size="sm" icon={<Trash2 size={16} />} onClick={handleDeleteSelected}>
                Supprimer
              </Button>
            </div>
          </div>
        )}

        <Table>
          <TableHead>
            <TableRow>
              <TableCell isHeader>
                <input
                  type="checkbox"
                  checked={selectedPatients.length === filteredDossiers.length && filteredDossiers.length > 0}
                  onChange={handleSelectAll}
                />
              </TableCell>
              <TableCell isHeader>Date</TableCell>
              <TableCell isHeader>
                <div className="flex items-center">
                  Patient
                  <ArrowUpDown size={16} className="ml-2 text-gray-400" />
                </div>
              </TableCell>
              <TableCell isHeader>Contacts</TableCell>
              <TableCell isHeader>Type de trouble</TableCell>
              <TableCell isHeader className="text-right"><span className="sr-only">Actions</span></TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredDossiers.length > 0 ? filteredDossiers.map(dossier => (
              <TableRow key={dossier.id} isClickable>
                <TableCell>
                  <input
                    type="checkbox"
                    checked={selectedPatients.includes(dossier.id)}
                    onChange={() => handleSelectPatient(dossier.id)}
                  />
                </TableCell>

                <TableCell>{formatDate(dossier.date_creation)}</TableCell>

                <TableCell>
                  <div className="font-medium text-blue-600">{dossier.patient.nom.toUpperCase()} {dossier.patient.prenom}</div>
                  <div className="text-xs text-gray-500">Né(e) le {formatDate(dossier.patient.date_naissance)}</div>
                </TableCell>

                <TableCell>
                  <div className="flex flex-col space-y-1">
                    <div className="flex items-center text-sm"><Phone size={14} className="mr-2" />{dossier.patient.telephone}</div>
                    <div className="flex items-center text-sm"><Mail size={14} className="mr-2" />{dossier.patient.email}</div>
                  </div>
                </TableCell>

                <TableCell>{dossier.liste_troubles?.join(', ') || dossier.trouble || '-'}</TableCell>

                <TableCell align="right" className="pr-4">
                  <div className="flex gap-3 justify-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Eye size={16} />}
                      onClick={() => handleViewPatient(dossier.id)}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Edit size={16} />}
                      onClick={() => handleEditRecord(dossier.id)}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Trash2 size={16} />}
                      onClick={() => handleDeleteDossier(dossier.id)}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Download size={16} />}
                      // je dois ajouter action téléchargement
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Send size={16} />}
                      // same thing
                    />
                  </div>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <td colSpan={6} className="text-center py-8">Aucun patient trouvé</td>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
};
