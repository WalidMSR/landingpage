// AddPatientList.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import Select from 'react-select';
import { ArrowLeft, Trash2, Plus ,  ChevronDown, ChevronRight} from 'lucide-react';

import { Card } from '../../components/ui-ortho/Card';
import { Input } from '../../components/ui-ortho/Input';
import { Button } from '../../components/ui-ortho/Button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui-ortho/tabs';
import { Textarea } from '../../components/ui-ortho/textarea';
import { medicalRecordsService } from '../../services/medicalRecordsService';
import { patientService } from '../../services/patientService';
import { MedicalFile } from '../../services/medicalRecordsService';

interface CollapsibleSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}
interface PatientSelectProps {
  patientsOptions: PatientOption[];
  selectedPatient: PatientOption | null;
  onChange: (patient: PatientOption | null) => void;
  error?: string;
  loading: boolean;
  isDisabled?: boolean;
  placeholder?: string;
  noOptionsMessage?: () => string;
  isClearable?: boolean;
}

export interface TroubleItem {
  
  id: number;
  type: string;
  // Champs spécifiques à chaque trouble
  // Dyslexie
  dyslexieFrequenceLecture?: string;
  dyslexieComprehension?: string;
  // Bégaiement
  begaiementFrequenceBlocage?: string;
  begaiementSituations?: string;
  // Trouble du langage (ex. retard langage)
  troubleLangageComprehension?: string;
  troubleLangageProduction?: string;
  // Dysphasie
  type_dysphasie?: string;
  niveau_langage?: string;
  // Dyscalculie
  type_dyscalculie?: string;
  niveau_maths?: string;
  // Dysgraphie
  type_dysgraphie?: string;
  niveau_ecriture?: string;
  // Dysphonie
  duree_concentration?: number;
  hyperactivite?: boolean;
  // TSA
  type_tsa?: string;
  niveau_autonomie?: string;
  // Trouble de deglutition
  type_trouble_deglutition?: string;
  gravite_deglutition?: string;

  // Retard langage
  type_retard?: string;
  frequence_retard?: number;

  // Trouble pragmatique
  type_trouble_pragmatique?: string;
  gravite_pragmatique?: string;

  // champs spécifiques pour des autres troubles ( l'ajout des autres troubles si nécessaire)

}

interface PatientOption {
  value: number;
  label: string;
  nom: string;
  prenom: string;
  telephone?: string;
}

// Update FileItem interface to handle both local and remote files
interface FileItem {
  id: number;
  type: string;
  file: File | null;
  url?: string; // URL for remote files
  dateAjout?: string; // Date of upload
}

function mapMedicalFileToFileItem(mf: MedicalFile): FileItem {
  return {
    id: Number(mf.id),       // convertir string id en number si besoin
    type: mf.file_type,      // utiliser le champ file_type du backend
    file: null,              // pas de File natif côté client pour fichier distant, on met null
  };
}

// Const options 
const PatientSelect: React.FC<{
  patientsOptions: PatientOption[];
  selectedPatient: PatientOption | null;
  onChange: (patient: PatientOption | null) => void;
  error?: string;
  loading: boolean;
  isDisabled?: boolean;
}> = ({
  patientsOptions,
  selectedPatient,
  onChange,
  error,
  loading,
  isDisabled,
}) => (
  <div>
    <h3 className="text-lg font-medium text-gray-900 mb-4">Sélection du patient</h3>
    <Select
      options={patientsOptions}
      value={selectedPatient}
      onChange={onChange}
      isLoading={loading}
      placeholder="Recherchez un patient..."
      noOptionsMessage={() => "Aucun patient trouvé"}
      isClearable={!isDisabled}
      isDisabled={isDisabled}
      getOptionLabel={(e) =>
        `${e.nom?.toUpperCase() || ''} ${e.prenom || ''} ${e.telephone ? `(${e.telephone})` : ''}`
      }
      getOptionValue={(e) => e.value.toString()}
      className="react-select-container"
      classNamePrefix="react-select"
    />
    {error && <p className="text-red-600 mt-1">{error}</p>}
  </div>
);


export const situationFamilialeOptions = [
  { value: '', label: 'Sélectionner' },
  { value: 'parents_ensemble', label: 'Les parents vivent ensemble' },
  { value: 'parents_separes', label: 'Parents séparés' },
  { value: 'famille_recomposee', label: 'Famille recomposée' },
  { value: 'autre', label: 'Autre' },
];

export const personnesQuotidienOptions = [
  { value: '', label: 'Sélectionner' },
  { value: 'parents_ensemble', label: 'Les deux parents' },
  { value: 'mere_seule', label: 'Mère uniquement' },
  { value: 'pere_seul', label: 'Père uniquement' },
  { value: 'autre', label: 'Autre' },
];

export const modeAccouchementOptions = [
  { value: '', label: 'Sélectionner' },
  { value: 'voie_basse', label: 'Voie basse' },
  { value: 'cesarienne', label: 'Césarienne' },
];

export const deroulementAccouchementOptions = [
  { value: '', label: 'Sélectionner' },
  { value: 'facile', label: 'Facile' },
  { value: 'difficile', label: 'Difficile' },
  { value: 'provoque', label: 'Provoqué' },
];

export const criNaissanceOptions = [
  { value: '', label: 'Sélectionner' },
  { value: 'present', label: 'Présent' },
  { value: 'faible', label: 'Faible' },
  { value: 'absent', label: 'Absent' },
];

export const etatMereApresAccouchementOptions = [
  { value: '', label: 'Sélectionner' },
  { value: 'bonne', label: 'Bonne' },
  { value: 'fatiguee', label: 'Fatiguée' },
  { value: 'depression', label: 'Dépression post-partum' },
];

export const alimentationBebeOptions = [
  { value: '', label: 'Sélectionner' },
  { value: 'allaitement_maternel', label: 'Allaitement maternel exclusif' },
  { value: 'mixte', label: 'Mixte' },
  { value: 'biberon', label: 'Biberon uniquement' },
];

export const sommeilBebeOptions = [
  { value: '', label: 'Sélectionner' },
  { value: 'calme', label: 'Calme' },
  { value: 'agite', label: 'Agité' },
  { value: 'reveils_frequents', label: 'Réveils fréquents' },
  { value: 'endormissement_difficile', label: 'Endormissement difficile' },
];

export const comprehensionVerbaleNiveauOptions = [
  { value: '', label: 'Sélectionner' },
  { value: 'normale', label: 'Normale' },
  { value: 'retardee', label: 'Retardée' },
];

export const expressionVerbaleNiveauOptions = [
  { value: '', label: 'Sélectionner' },
  { value: 'mots_isoles', label: 'Mots isolés' },
  { value: 'phrases_simples', label: 'Phrases simples' },
  { value: 'absente', label: 'Absente' },
];

export const intelligibiliteOptions = [
  { value: '', label: 'Sélectionner' },
  { value: 'bonne', label: 'Bonne' },
  { value: 'moyenne', label: 'Moyenne' },
  { value: 'faible', label: 'Faible' },
];

export const langageActuelOptions = [
  { value: '', label: 'Sélectionner' },
  { value: 'compréhensible', label: 'Compréhensible' },
  { value: 'peu_clair', label: 'Peu clair' },
  { value: 'absence_langage', label: 'Absence de langage verbal' },
];

export const contactVisuelOptions = [
  { value: '', label: 'Sélectionner' },
  { value: 'bon', label: 'Bon' },
  { value: 'faible', label: 'Faible' },
];

export const relationsSocialesOptions = [
  { value: '', label: 'Sélectionner' },
  { value: 'normales', label: 'Normales' },
  { value: 'reduites', label: 'Réduites' },
  { value: 'absentes', label: 'Absentes' },
];
export interface ExamenComplementaire {
  id: number;
  type_examen: string;
  fichier: string; // URL complète du fichier
  date_ajout: string;
  dossier: number; // id du dossier auquel se rattache ce fichier
  onUpload: (file: File) => Promise<void>;
}

export interface LettreOrientation {
  id: number;
  fichier: string;
  date_ajout: string;
  dossier: number;
  onUpload: (file: File) => Promise<void>;
}

export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  children,
  defaultOpen = true,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section className="border rounded bg-gray-50">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-6 py-4 bg-gray-100 hover:bg-gray-200 transition text-left"
      >
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        {isOpen ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
      </button>

      {isOpen && <div className="p-6 space-y-6">{children}</div>}
    </section>
  );
};

const ExamenComplementaireUpload: React.FC<{
  examens: FileItem[];
  onExamensChange: (examens: FileItem[]) => void;
  onUpload: (file: File) => Promise<void>;
}> = ({ examens, onExamensChange, onUpload }) => {
  const handleAddExamen = () => {
    onExamensChange([...examens, { id: Date.now(), type: '', file: null }]);
  };

  const handleTypeChange = (id: number, value: string) => {
    onExamensChange(
      examens.map((ex) => (ex.id === id ? { ...ex, type: value } : ex))
    );
  };

  const handleFileChange = (id: number, file: File | null) => {
    onExamensChange(
      examens.map((ex) => (ex.id === id ? { ...ex, file } : ex))
    );
  };

  const handleRemove = (id: number) => {
    onExamensChange(examens.filter((ex) => ex.id !== id));
  };

  return (
    <div className="space-y-4">
      <h3 className="font-medium text-gray-700">Examens complémentaires</h3>

      {examens.map(({ id, type, file, url, dateAjout }) => (
        <div key={id} className="flex items-start gap-3 p-3 border rounded-md bg-white">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Type d'examen
              </label>
              <Input
                type="text"
                placeholder="EEG, ORL, etc."
                value={type}
                onChange={(e) => handleTypeChange(id, e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Fichier
              </label>
              <div className="flex gap-2">
                {url ? (
                  <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
                    Voir le fichier
                  </a>
                ) : (
                  <Input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) =>
                      handleFileChange(id, e.target.files ? e.target.files[0] : null)
                    }
                    required
                  />
                )}
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  icon={<Trash2 size={16} />}
                  onClick={() => handleRemove(id)}
                >
                </Button>
              </div>
            </div>
          </div>

          {file && (
            <div className="text-xs text-gray-500 mt-1">
              Fichier: {file.name} ({(file.size / 1024).toFixed(1)} KB)
            </div>
          )}
          {url && (
            <div className="text-xs text-gray-500 mt-1">
              Date d'ajout: {dateAjout || 'Inconnue'}
            </div>
          )}
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        onClick={handleAddExamen}
        className="mt-2"
      >
        <Plus size={16} className="mr-2" />
        Ajouter un examen
      </Button>
    </div>
  );
};

const LettreOrientationUpload: React.FC<{
  lettres: FileItem[];
  onLettresChange: (lettres: FileItem[]) => void;
  onUpload: (file: File) => Promise<void>;
}> = ({ lettres, onLettresChange, onUpload }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onLettresChange([...lettres, { id: Date.now(), type: 'lettre', file: e.target.files[0] }]);
    }
  };

  const handleRemove = (id: number) => {
    onLettresChange(lettres.filter((l) => l.id !== id));
  };

  return (
    <div className="space-y-4">
      <h3 className="font-medium text-gray-700">Lettres d'orientation</h3>

      {lettres.map(({ id, file, url, dateAjout }) => (
        <div key={id} className="flex items-center justify-between p-3 border rounded-md bg-white">
          <div className="flex items-center gap-3">
            <div className="bg-gray-100 p-2 rounded">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              {url ? (
                <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
                  Voir le fichier
                </a>
              ) : (
                <p className="font-medium text-sm">{file?.name || 'Fichier inconnu'}</p>
              )}
              <p className="text-xs text-gray-500">
                {file ? `${(file.size / 1024).toFixed(1)} KB` : 'Taille inconnue'}
              </p>
            </div>
          </div>

          <Button
            variant="danger"
            size="sm"
            onClick={() => handleRemove(id)}
          >
            <Trash2 size={16} />
          </Button>
        </div>
      ))}

      <div className="mt-4">
        <label className="block text-sm font-medium text-gray-600 mb-2">
          Ajouter une lettre d'orientation
        </label>
        <div className="flex gap-2">
          <Input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
          />
          <Button
            variant="outline"
            onClick={() => onLettresChange([])}
            disabled={lettres.length === 0}
          >
            Tout supprimer
          </Button>
        </div>
      </div>
    </div>
  );
};

const TroubleSection: React.FC<{
  troubles: TroubleItem[];
  onTroublesChange: (troubles: TroubleItem[]) => void;
}> = ({ troubles, onTroublesChange }) => {
  const handleAddTrouble = () => {
    const newTrouble: TroubleItem = {
      id: Date.now(),
      type: '',
      dyslexieFrequenceLecture: '',
      dyslexieComprehension: '',
      begaiementFrequenceBlocage: '',
      begaiementSituations: '',
      troubleLangageComprehension: '',
      troubleLangageProduction: '',
    };
    onTroublesChange([...troubles, newTrouble]);
  };

  const handleRemoveTrouble = (id: number) => {
    onTroublesChange(troubles.filter(trouble => trouble.id !== id));
  };


  const handleTroubleChange = (id: number, field: keyof TroubleItem, value: string | boolean) => {
    onTroublesChange(
      troubles.map(trouble => 
        trouble.id === id ? { ...trouble, [field]: value } : trouble
      )
    );
  };
  // Champs spécifiques à chaque trouble
  const renderTroubleSpecificFields = (trouble: TroubleItem) => {
    switch (trouble.type) {
      // Dyslexie
      case 'Dyslexie':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fréquence de la lecture
              </label>
              <Input 
                value={trouble.dyslexieFrequenceLecture || ''} 
                onChange={e => handleTroubleChange(trouble.id, 'dyslexieFrequenceLecture', e.target.value)} 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Compréhension écrite
              </label>
              <Textarea 
                value={trouble.dyslexieComprehension || ''} 
                onChange={e => handleTroubleChange(trouble.id, 'dyslexieComprehension', e.target.value)} 
                rows={3} 
              />
            </div>
          </div>
        );
      // Begaiement
      case 'Bégaiement':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fréquence des blocages
              </label>
              <Input 
                value={trouble.begaiementFrequenceBlocage || ''}
                onChange={e => handleTroubleChange(trouble.id, 'begaiementFrequenceBlocage', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Situations problématiques
              </label>
              <Textarea 
                value={trouble.begaiementSituations || ''} 
                onChange={e => handleTroubleChange(trouble.id, 'begaiementSituations', e.target.value)} 
                rows={3} 
              />
            </div>
          </div>
        );
      // Trouble du langage
      case 'Retard de langage':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Compréhension du langage
              </label>
              <Textarea 
                value={trouble.troubleLangageComprehension || ''} 
                onChange={e => handleTroubleChange(trouble.id, 'troubleLangageComprehension', e.target.value)} 
                rows={3} 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Production du langage
              </label>
              <Textarea 
                value={trouble.troubleLangageProduction || ''} 
                onChange={e => handleTroubleChange(trouble.id, 'troubleLangageProduction', e.target.value)} 
                rows={3} 
              />
            </div>
          </div>
        );
      // Dysphasie
      case 'Dysphasie':

        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type de dysphasie
              </label>
              <Input 
                value={trouble.type_dysphasie || ''} 
                onChange={e => handleTroubleChange(trouble.id, 'type_dysphasie', e.target.value)} 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Niveau de langage
              </label>
              <Input 
                value={trouble.niveau_langage || ''} 
                onChange={e => handleTroubleChange(trouble.id, 'niveau_langage', e.target.value)} 
              />
            </div>
          </div>
        );
      
      // Dyscalculie
      case 'Dyscalculie':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type de dyscalculie
              </label>
              <Input 
                value={trouble.type_dyscalculie || ''} 
                onChange={e => handleTroubleChange(trouble.id, 'type_dyscalculie', e.target.value)} 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Niveau en mathématiques
              </label>
              <Input 
                value={trouble.niveau_maths || ''} 
                onChange={e => handleTroubleChange(trouble.id, 'niveau_maths', e.target.value)} 
              />
            </div>
          </div>
        );
      // Dysgraphie
      case 'Dysgraphie':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type de dysgraphie
              </label>
              <Input 
                value={trouble.type_dysgraphie || ''} 
                onChange={e => handleTroubleChange(trouble.id, 'type_dysgraphie', e.target.value)} 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Niveau en écriture
              </label>
              <Input 
                value={trouble.niveau_ecriture || ''} 
                onChange={e => handleTroubleChange(trouble.id, 'niveau_ecriture', e.target.value)} 
              />
            </div>
          </div>
        );
      // Dysphonie
      case 'Dysphonie':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Durée de concentration
              </label>
              <Input 
                type="number"
                value={trouble.duree_concentration || ''} 
                onChange={e => handleTroubleChange(trouble.id, 'duree_concentration', e.target.value)} 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hyperactivité
              </label>
              <Input 
                type="checkbox"
                checked={trouble.hyperactivite || false} 
                onChange={e => handleTroubleChange(trouble.id, 'hyperactivite', e.target.checked)}
              />
            </div>
          </div>
        );
      // Trouble du spectre autistique (TSA)
      case 'TSA':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type de TSA
              </label>
              <Input 
                value={trouble.type_tsa || ''} 
                onChange={e => handleTroubleChange(trouble.id, 'type_tsa', e.target.value)} 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Niveau d'autonomie
              </label>
              <Input 
                value={trouble.niveau_autonomie || ''} 
                onChange={e => handleTroubleChange(trouble.id, 'niveau_autonomie', e.target.value)} 
              />
            </div>
          </div>
        );
      // Trouble de déglutition ...
      
      
        default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {troubles.map((trouble, index) => (
        <div key={trouble.id} className="border rounded-lg p-4 bg-white relative">
          <div className="flex items-center justify-between mb-4">
            <span className="font-semibold text-blue-700">
              
              Trouble {index + 1}
            </span>
            {troubles.length > 1 && (
              <Button
                type="button"
                variant="danger"
                size="sm"
                icon={<Trash2 size={16} />}
                onClick={() => handleRemoveTrouble(trouble.id)}
              >
                Supprimer
              </Button>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type de trouble
            </label>
            <select
              className="border rounded w-full p-2 mb-4"
              value={trouble.type}
              onChange={(e) => handleTroubleChange(trouble.id, 'type', e.target.value)}
            >
              <option value="">Sélectionner</option>
              <option value="Dyslexie">Dyslexie</option>
              <option value="Bégaiement">Bégaiement</option>
              <option value="Retard de langage">Retard de langage</option>
              <option value="Dysphasie">Dysphasie</option>
              <option value="Dysarthrie">Dysarthrie</option>
              <option value="Apraxie">Apraxie</option>
              
            </select>
          </div>

          {renderTroubleSpecificFields(trouble)}
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        onClick={handleAddTrouble}
      >
        <Plus size={16} className="mr-2" />
        Ajouter un trouble
      </Button>
    </div>
  );
};

const AddPatientList: React.FC = () => {
  console.log("Rendering AddPatientList");
  const navigate = useNavigate();

  const location = useLocation();
  console.log('Dossier reçu :', location.state?.dossier);
  const dossier = location.state?.dossier; // undefined si création
  /* console.log('Dossier reçu en modification:', dossier) */;
  // const selectedTrouble = (location.state as { trouble?: string })?.trouble || '';

  
  const [anamnese, setAnamnese] = useState('');
  const [examens, setExamens] = useState<FileItem[]>([]);
  const [lettres, setLettres] = useState<{ id: number; url?: string }[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<boolean>(false);
  
   // ------------------ Etats du formulaire -----------------------
  const [troubles, setTroubles] = useState<TroubleItem[]>([
    {
      id: Date.now(),
      type: '',
      dyslexieFrequenceLecture: '',
      dyslexieComprehension: '',
      begaiementFrequenceBlocage: '',
      begaiementSituations: '',
      troubleLangageComprehension: '',
      troubleLangageProduction: '',
      // champs spécifiques pour des autres troubles ( l'ajout des autres troubles si nécessaire)
    }
  ]);
   // État pour la sélection patient dans le select
  const [patientsOptions, setPatientsOptions] = useState<PatientOption[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<PatientOption | null>(null);
  // 1 - Informations générales
  const [professionScolarite, setProfessionScolarite] = useState('');
  const [personnesPresentes, setPersonnesPresentes] = useState('');
  const [motifConsultation, setMotifConsultation] = useState('');
  const [orientationOrthophonie, setOrientationOrthophonie] = useState('');
  const [problemePrincipal, setProblemePrincipal] = useState('');
  const [dateDebutDifficultes, setDateDebutDifficultes] = useState<string | null>(null);
  const [tentativesRemediation, setTentativesRemediation] = useState('');

  // 2 - Cadre familial et social
  const [nomPere, setNomPere] = useState('');
  const [agePere, setAgePere] = useState<number | ''>('');
  const [groupeSanguinPere, setGroupeSanguinPere] = useState('');
  const [nomMere, setNomMere] = useState('');
  const [ageMere, setAgeMere] = useState<number | ''>('');
  const [groupeSanguinMere, setGroupeSanguinMere] = useState('');
  const [professionMere, setProfessionMere] = useState('');
  const [professionPere, setProfessionPere] = useState('');
  const [telephoneParents, setTelephoneParents] = useState('');
  const [lienParental, setLienParental] = useState('');
  const [situationFamiliale, setSituationFamiliale] = useState('');
  const [situationFamilialeAutre, setSituationFamilialeAutre] = useState('');
  const [personnesQuotidien, setPersonnesQuotidien] = useState('');
  const [antecedentsFamiliaux, setAntecedentsFamiliaux] = useState('');
  const [fratrie, setFratrie] = useState('');
  const [rangEnfant, setRangEnfant] = useState('');
  const [languesQuotidien, setLanguesQuotidien] = useState('');
  const [languesMaison, setLanguesMaison] = useState('');
  const [langueMaternelle, setLangueMaternelle] = useState('');
  const [modeGarde, setModeGarde] = useState('');

  // 3 - Antécédents médicaux
  const [grossesseDesiree, setGrossesseDesiree] = useState<boolean | null>(null);
  const [sexeDesire, setSexeDesire] = useState<boolean | null>(null);
  const [typeGrossesse, setTypeGrossesse] = useState('');
  const [precisionsGrossesse, setPrecisionsGrossesse] = useState('');
  const [maladiesGrossesse, setMaladiesGrossesse] = useState('');
  const [medicamentsGrossesse, setMedicamentsGrossesse] = useState('');
  const [suiviMedicalGrossesse, setSuiviMedicalGrossesse] = useState<boolean | null>(null);
  const [dureeGrossesse, setDureeGrossesse] = useState('');

  const [accouchementATerme, setAccouchementATerme] = useState<boolean | null>(null);
  const [modeAccouchement, setModeAccouchement] = useState('');
  const [deroulementAccouchement, setDeroulementAccouchement] = useState('');

  const [couleurBebeNaissance, setCouleurBebeNaissance] = useState('');
  const [criNaissance, setCriNaissance] = useState('');
  const [sourireSocial, setSourireSocial] = useState<boolean | null>(null);
  const [poidsNaissance, setPoidsNaissance] = useState<number | ''>('');
  const [tailleNaissance, setTailleNaissance] = useState<number | ''>('');
  const [perimetreCranien, setPerimetreCranien] = useState<number | ''>('');

  const [complicationsNeonatales, setComplicationsNeonatales] = useState<boolean | null>(null);
  const [sejourCouveuse, setSejourCouveuse] = useState<boolean | null>(null);
  const [motifCouveuse, setMotifCouveuse] = useState('');
  const [hospitalisationApresNaissance, setHospitalisationApresNaissance] = useState<boolean | null>(null);
  const [precisionsHospitalisation, setPrecisionsHospitalisation] = useState('');
  const [etatMereApresAccouchement, setEtatMereApresAccouchement] = useState('');
  const [dureeSejourMaternite, setDureeSejourMaternite] = useState('');
  const [alimentationBebe, setAlimentationBebe] = useState('');
  const [frequenceTolerenceAlimentation, setFrequenceTolerenceAlimentation] = useState('');
  const [sommeilBebe, setSommeilBebe] = useState('');
  const [heuresSommeilEstimees, setHeuresSommeilEstimees] = useState('');
  const [interventionsMedicales, setInterventionsMedicales] = useState<boolean | null>(null);
  const [precisionsInterventions, setPrecisionsInterventions] = useState('');

  // 4 - Développement psychomoteur
  const [sourireSocialAge, setSourireSocialAge] = useState('');
  const [tenueTeteAge, setTenueTeteAge] = useState('');
  const [assiseAutonomeAge, setAssiseAutonomeAge] = useState('');
  const [marcheAge, setMarcheAge] = useState('');
  const [propreteAge, setPropreteAge] = useState('');
  const [motriciteFineAge, setMotriciteFineAge] = useState('');

  // 5 - Développement du langage
  const [premiersBabillages, setPremiersBabillages] = useState<boolean | null>(null);
  const [premiersBabillagesAge, setPremiersBabillagesAge] = useState('');
  const [apparitionPremiersMots, setApparitionPremiersMots] = useState<boolean | null>(null);
  const [apparitionPremiersMotsAge, setApparitionPremiersMotsAge] = useState('');
  const [assemblageDeuxMots, setAssemblageDeuxMots] = useState<boolean | null>(null);
  const [assemblageDeuxMotsAge, setAssemblageDeuxMotsAge] = useState('');
  const [comprehensionVerbale, setComprehensionVerbale] = useState<boolean | null>(null);
  const [comprehensionVerbaleNiveau, setComprehensionVerbaleNiveau] = useState('');
  const [expressionVerbale, setExpressionVerbale] = useState<boolean | null>(null);
  const [expressionVerbaleNiveau, setExpressionVerbaleNiveau] = useState('');
  const [intelligibilite, setIntelligibilite] = useState('');
  const [gestesCompensation, setGestesCompensation] = useState<boolean | null>(null);
  const [interetCommunication, setInteretCommunication] = useState<boolean | null>(null);
  const [langageActuel, setLangageActuel] = useState('');
  const [languesExposition, setLanguesExposition] = useState('');

  // 6 - Comportement / Socialisation
  const [contactVisuel, setContactVisuel] = useState('');
  const [relationsSociales, setRelationsSociales] = useState('');
  const [jeuSymbolique, setJeuSymbolique] = useState<boolean | null>(null);
  const [frequenceInteractionsEnfants, setFrequenceInteractionsEnfants] = useState<boolean | null>(null);
  const [qualiteEchanges, setQualiteEchanges] = useState('');
  const [comportementsParticuliers, setComportementsParticuliers] = useState('');

  // 7 - Scolarité
  const [etablissementFrequenté, setEtablissementFrequenté] = useState('');
  const [niveauActuel, setNiveauActuel] = useState('');
  const [difficultesSignalees, setDifficultesSignalees] = useState('');
  const [aeshAccompagnement, setAeshAccompagnement] = useState<boolean | null>(null);

  // 8 - Santé générale
  const [antecedentsMedicaux, setAntecedentsMedicaux] = useState('');
  const [orl, setOrl] = useState('');
  const [neurologiques, setNeurologiques] = useState('');
  const [allergies, setAllergies] = useState<boolean | null>(null);
  const [asthme, setAsthme] = useState<boolean | null>(null);
  const [epilepsie, setEpilepsie] = useState<boolean | null>(null);
  const [autresMaladies, setAutresMaladies] = useState('');
  const [medicamentActuel, setMedicamentActuel] = useState('');

  const [remarquesComplementaires, setRemarquesComplementaires] = useState('');


/*  const dossier.patient = location.state?.patient;*/
  const isEditing = Boolean(dossier);// true si modification
  const isDisabled = isEditing;
  // ------------------ Chargement patients pour le select -----------------------
  useEffect(() => {
    const loadPatients = async () => {
      setLoading(true);
      try {
        const patients = await patientService.getPatients();
        const options: PatientOption[] = patients.map(p => ({
          value: p.id,
          label: `${p.nom?.toUpperCase() || ''} ${p.prenom || ''}${p.telephone ? ` (${p.telephone})` : ''}`,
          nom: p.nom,
          prenom: p.prenom,
          telephone: p.telephone,
        }));
        setPatientsOptions(options);
      } catch {
        setPatientsOptions([]);
      } finally {
        setLoading(false);
      }
    };
    loadPatients();
  }, []);

  // ------------------ Initialisation de l'état en modification ----------------
  useEffect(() => {
    /* console.log('Initialisation formulaire avec dossier:', dossier); */
    if (dossier) {
     /*  console.log('Dossier patient:', dossier.patient); */
      // Affiche toutes les clés à plat, par exemple pour vérifier les noms
    /* console.log('Keys dans dossier:', Object.keys(dossier)); */
      setSelectedPatient({ // Infos patient : dans dossier.patient
        value: dossier.patient.id,
        label: `${dossier.patient.nom?.toUpperCase() || ''} ${dossier.patient.prenom || ''} ${dossier.patient.telephone ? `(${dossier.patient.telephone})` : ''}`,
        nom: dossier.patient.nom,
        prenom: dossier.patient.prenom,
        telephone: dossier.patient.telephone,
      });
       // Champs dossier : au niveau dossier, pas dossier.patient
      setProfessionScolarite(dossier. profession_scolarite || '');
      /* console.log('Profession Scolarité:', dossier.profession_scolarite); */
      setPersonnesPresentes(dossier.personnes_presentes || '');
      setMotifConsultation(dossier.motif_consultation || '');
      setOrientationOrthophonie(dossier.orientation_orthophonie || '');
      setProblemePrincipal(dossier.probleme_principal || '');
      setDateDebutDifficultes(dossier.date_debut_difficultes || null);
      setTentativesRemediation(dossier.tentatives_remediation || '');

      setNomPere(dossier.nom_pere || '');
      setAgePere(dossier.age_pere ?? '');
      setGroupeSanguinPere(dossier.groupe_sanguin_pere || '');
      setNomMere(dossier.nom_mere || '');
      setAgeMere(dossier.age_mere ?? '');
      setGroupeSanguinMere(dossier.groupe_sanguin_mere || '');
      setProfessionMere(dossier.profession_mere || '');
      setProfessionPere(dossier.profession_pere || '');
      setTelephoneParents(dossier.telephone_parents || '');
      setLienParental(dossier.lien_parental || '');
      setSituationFamiliale(dossier.situation_familiale || '');
      setSituationFamilialeAutre(dossier.situation_familialeAutre || '');
      setPersonnesQuotidien(dossier.personnes_quotidien || '');
      setAntecedentsFamiliaux(dossier.antecedents_familiaux || '');
      setFratrie(dossier.fratrie || '');
      setRangEnfant(dossier.rang_enfant || '');
      setLanguesQuotidien(dossier.langues_quotidien || '');
      setLanguesMaison(dossier.langues_maison || '');
      setLangueMaternelle(dossier.langue_maternelle || '');
      setModeGarde(dossier.mode_garde || '');

      setGrossesseDesiree(dossier.grossesse_desiree ?? null);
      setSexeDesire(dossier.sexe_desire ?? null);
      setTypeGrossesse(dossier.type_grossesse || '');
      setPrecisionsGrossesse(dossier.precisions_grossesse || '');
      setMaladiesGrossesse(dossier.maladies_grossesse || '');
      setMedicamentsGrossesse(dossier.medicaments_grossesse || '');
      setSuiviMedicalGrossesse(dossier.suivi_medical_grossesse ?? null);
      setDureeGrossesse(dossier.duree_grossesse || '');

      setAccouchementATerme(dossier.accouchement_a_terme ?? null);
      setModeAccouchement(dossier.mode_accouchement || '');
      setDeroulementAccouchement(dossier.deroulement_accouchement || '');

      setCouleurBebeNaissance(dossier.couleur_bebe_naissance || '');
      setCriNaissance(dossier.cri_naissance || '');
      setSourireSocial(dossier.sourire_social ?? null);
      setPoidsNaissance(dossier.poids_naissance ?? '');
      setTailleNaissance(dossier.taille_naissance ?? '');
      setPerimetreCranien(dossier.perimetre_cranien ?? '');

      setComplicationsNeonatales(dossier.complications_neonatales ?? null);
      setSejourCouveuse(dossier.sejour_couveuse ?? null);
      setMotifCouveuse(dossier.motif_couveuse || '');
      setHospitalisationApresNaissance(dossier.hospitalisation_apres_naissance ?? null);
      setPrecisionsHospitalisation(dossier.precisions_hospitalisation || '');
      setEtatMereApresAccouchement(dossier.etat_mere_apres_accouchement || '');
      setDureeSejourMaternite(dossier.duree_sejour_maternite || '');
      setAlimentationBebe(dossier.alimentation_bebe || '');
      setFrequenceTolerenceAlimentation(dossier.frequence_tolérance_alimentation || '');
      setSommeilBebe(dossier.sommeil_bebe || '');
      setHeuresSommeilEstimees(dossier.heures_sommeil_estimees || '');
      setInterventionsMedicales(dossier.interventions_medicales ?? null);
      setPrecisionsInterventions(dossier.precisions_interventions || '');

      setSourireSocialAge(dossier.sourire_social_age || '');
      setTenueTeteAge(dossier.tenue_tete_age || '');
      setAssiseAutonomeAge(dossier.assise_autonome_age || '');
      setMarcheAge(dossier.marche_age || '');
      setPropreteAge(dossier.proprete_age || '');
      setMotriciteFineAge(dossier.motricite_fine_age || '');

      setPremiersBabillages(dossier.premiers_babillages ?? null);
      setPremiersBabillagesAge(dossier.premiers_babillages_age || '');
      setApparitionPremiersMots(dossier.apparition_premiers_mots ?? null);
      setApparitionPremiersMotsAge(dossier.apparition_premiers_mots_age || '');
      setAssemblageDeuxMots(dossier.assemblage_deux_mots ?? null);
      setAssemblageDeuxMotsAge(dossier.assemblage_deux_mots_age || '');
      setComprehensionVerbale(dossier.comprehension_verbale ?? null);
      setComprehensionVerbaleNiveau(dossier.comprehension_verbale_niveau || '');
      setExpressionVerbale(dossier.expression_verbale ?? null);
      setExpressionVerbaleNiveau(dossier.expression_verbale_niveau || '');
      setIntelligibilite(dossier.intelligibilite || '');
      setGestesCompensation(dossier.gestes_compensation ?? null);
      setInteretCommunication(dossier.interet_communication ?? null);
      setLangageActuel(dossier.langage_actuel || '');
      setLanguesExposition(dossier.langues_exposition || '');

      setContactVisuel(dossier.contact_visuel || '');
      setRelationsSociales(dossier.relations_sociales || '');
      setJeuSymbolique(dossier.jeu_symbolique ?? null);
      setFrequenceInteractionsEnfants(dossier.frequence_interactions_enfants ?? null);
      setQualiteEchanges(dossier.qualite_echanges || '');
      setComportementsParticuliers(dossier.comportements_particuliers || '');

      setEtablissementFrequenté(dossier.etablissement_frequente || '');
      setNiveauActuel(dossier.niveau_actuel || '');
      setDifficultesSignalees(dossier.difficultes_signalees || '');
      setAeshAccompagnement(dossier.aesh_accompagnement ?? null);

      setAntecedentsMedicaux(dossier.antecedents_medicaux || '');
      setOrl(dossier.orl || '');
      setNeurologiques(dossier.neurologiques || '');
      setAllergies(dossier.allergies ?? null);
      setAsthme(dossier.asthme ?? null);
      setEpilepsie(dossier.epilepsie ?? null);
      setAutresMaladies(dossier.autres_maladies || '');
      setMedicamentActuel(dossier.medicament_actuel || '');

      setRemarquesComplementaires(dossier.remarques_complementaires || '');
  
      if (dossier) {
        if (dossier.troubles && Array.isArray(dossier.troubles) && dossier.troubles.length > 0) {
          // initialisation à partir de dossier (mode modif)
          console.log('Réinitialisation des troubles', dossier.troubles);
          setTroubles(
            dossier.troubles.map((t: any) => ({
              id: t.id || Date.now() + Math.random(),
              type: t.type || '',
              dyslexieFrequenceLecture: t.dyslexie_frequence_lecture || '',
              dyslexieComprehension: t.dyslexie_comprehension || '',
              begaiementFrequenceBlocage: t.begaiement_frequence_blocage || '',
              begaiementSituations: t.begaiement_situations || '',
              troubleLangageComprehension: t.trouble_langage_comprehension || '',
              troubleLangageProduction: t.trouble_langage_production || '',
              // Ajoutez les autres champs ici selon votre modèle
            }))
          );
        } else {
          // initialisation vide (mode ajout)
/*     console.log('Réinitialisation des troubles', dossier?.troubles);
 */          setTroubles([{ id: Date.now(), type: '' }]);
        }
      } else {
        // Pas de dossier => création => initialisation vide
        setTroubles([{ id: Date.now(), type: '' }]);
      }

      if (dossier) {
        const examensMapped: FileItem[] = (dossier.examens_complementaires || []).map((e: ExamenComplementaire) => ({
          id: e.id,
          type: e.type_examen || 'examen',
          file: null,
          url: e.fichier,
          dateAjout: e.date_ajout,
        }));
        setExamens(examensMapped);
        

        const lettresMapped: FileItem[] = (dossier.lettres_orientation || []).map((l: LettreOrientation) => ({
          id: l.id,
          type: 'lettre',
          file: null,
          url: l.fichier,
          dateAjout: l.date_ajout,
        }));
        setLettres(lettresMapped);
      } else {
        setExamens([]);
        setLettres([]);
      }
    }
    else {
      setSelectedPatient(null);                // Pas de patient sélectionné
      setProfessionScolarite('');
      setPersonnesPresentes('');
      setMotifConsultation('');
      setOrientationOrthophonie('');
      setProblemePrincipal('');
      setDateDebutDifficultes(null);
      setTentativesRemediation('');
    
      setNomPere('');
      setAgePere('');
      setGroupeSanguinPere('');
      setNomMere('');
      setAgeMere('');
      setGroupeSanguinMere('');
      setProfessionMere('');
      setProfessionPere('');
      setTelephoneParents('');
      setLienParental('');
      setSituationFamiliale('');
      setSituationFamilialeAutre('');
      setPersonnesQuotidien('');
      setAntecedentsFamiliaux('');
      setFratrie('');
      setRangEnfant('');
      setLanguesQuotidien('');
      setLanguesMaison('');
      setLangueMaternelle('');
      setModeGarde('');
    
      setGrossesseDesiree(null);
      setSexeDesire(null);
      setTypeGrossesse('');
      setPrecisionsGrossesse('');
      setMaladiesGrossesse('');
      setMedicamentsGrossesse('');
      setSuiviMedicalGrossesse(null);
      setDureeGrossesse('');
    
      setAccouchementATerme(null);
      setModeAccouchement('');
      setDeroulementAccouchement('');
    
      setCouleurBebeNaissance('');
      setCriNaissance('');
      setSourireSocial(null);
      setPoidsNaissance('');
      setTailleNaissance('');
      setPerimetreCranien('');
    
      setComplicationsNeonatales(null);
      setSejourCouveuse(null);
      setMotifCouveuse('');
      setHospitalisationApresNaissance(null);
      setPrecisionsHospitalisation('');
      setEtatMereApresAccouchement('');
      setDureeSejourMaternite('');
      setAlimentationBebe('');
      setFrequenceTolerenceAlimentation('');
      setSommeilBebe('');
      setHeuresSommeilEstimees('');
      setInterventionsMedicales(null);
      setPrecisionsInterventions('');
    
      setSourireSocialAge('');
      setTenueTeteAge('');
      setAssiseAutonomeAge('');
      setMarcheAge('');
      setPropreteAge('');
      setMotriciteFineAge('');
    
      setPremiersBabillages(null);
      setPremiersBabillagesAge('');
      setApparitionPremiersMots(null);
      setApparitionPremiersMotsAge('');
      setAssemblageDeuxMots(null);
      setAssemblageDeuxMotsAge('');
      setComprehensionVerbale(null);
      setComprehensionVerbaleNiveau('');
      setExpressionVerbale(null);
      setExpressionVerbaleNiveau('');
      setIntelligibilite('');
      setGestesCompensation(null);
      setInteretCommunication(null);
      setLangageActuel('');
      setLanguesExposition('');
    
      setContactVisuel('');
      setRelationsSociales('');
      setJeuSymbolique(null);
      setFrequenceInteractionsEnfants(null);
      setQualiteEchanges('');
      setComportementsParticuliers('');
    
      setEtablissementFrequenté('');
      setNiveauActuel('');
      setDifficultesSignalees('');
      setAeshAccompagnement(null);
    
      setAntecedentsMedicaux('');
      setOrl('');
      setNeurologiques('');
      setAllergies(null);
      setAsthme(null);
      setEpilepsie(null);
      setAutresMaladies('');
      setMedicamentActuel('');
    
      setRemarquesComplementaires('');
      console.log('Réinitialisation des troubles', dossier?.troubles);

      setTroubles([{ id: Date.now(), type: '' }]);
      /* setExamens([]);
      setLettres([]); */
    }
    
  }, [dossier]);
  

  // ------------------ Validation du formulaire -----------------------

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!selectedPatient) newErrors.patient = "Veuillez sélectionner un patient";
    //if (!anamnese.trim()) newErrors.testDescription = "Le champ anamnèse est requis";

    examens.forEach((examen, index) => {
      
      if (!examen.type.trim()) {
        newErrors[`examen_type_${index}`] = "Le type d'examen est requis";
      }
      if (!examen.file && !examen.url) {
        newErrors[`examen_file_${index}`] = "Veuillez sélectionner un fichier ou fournir une URL";
      }
    })

    lettres.forEach((lettre, index) => {
      if (!('url' in lettre) || !lettre.url) {
        newErrors[`lettre_${index}`] = "Veuillez sélectionner un fichier ou fournir une URL";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
 // ------------------ Soumission formulaire -----------------------
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
  
    const premierTrouble = troubles.length > 0 ? troubles[0] : null;
  
    // Construire objet payload avec mapping camelCase (frontend) -> snake_case (API)
    const payload: any = {
      patient_id: selectedPatient!.value,

      trouble: premierTrouble?.type || '',
  
      dyslexie_info: {},
      begaiement_info: {},
      retard_langage_info: {},
      // Ajoute ici d'autres troubles initialisés à null si besoin
  
      profession_scolarite: professionScolarite,
      personnes_presentes: personnesPresentes,
      motif_consultation: motifConsultation,
      orientation_orthophonie: orientationOrthophonie,
      probleme_principal: problemePrincipal,
      date_debut_difficultes: dateDebutDifficultes || null,
      tentatives_remediation: tentativesRemediation,
  
      nom_pere: nomPere,
      age_pere: agePere !== '' ? Number(agePere) : null,
      groupe_sanguin_pere: groupeSanguinPere,
      nom_mere: nomMere,
      age_mere: ageMere !== '' ? Number(ageMere) : null,
      groupe_sanguin_mere: groupeSanguinMere,
      profession_mere: professionMere,
      profession_pere: professionPere,
      telephone_parents: telephoneParents,
      lien_parental: lienParental,
      situation_familiale: situationFamiliale,
      situation_familiale_autre: situationFamilialeAutre,
      personnes_quotidien: personnesQuotidien,
      antecedents_familiaux: antecedentsFamiliaux,
      fratrie: fratrie,
      rang_enfant: rangEnfant,
      langues_quotidien: languesQuotidien,
      langues_maison: languesMaison,
      langue_maternelle: langueMaternelle,
      mode_garde: modeGarde,
  
      grossesse_desiree: grossesseDesiree !== null ? grossesseDesiree : null,
      sexe_desire: sexeDesire !== null ? sexeDesire : null,
      type_grossesse: typeGrossesse,
      precisions_grossesse: precisionsGrossesse,
      maladies_grossesse: maladiesGrossesse,
      medicaments_grossesse: medicamentsGrossesse,
      suivi_medical_grossesse: suiviMedicalGrossesse !== null ? suiviMedicalGrossesse : null,
      duree_grossesse: dureeGrossesse,
  
      accouchement_a_terme: accouchementATerme !== null ? accouchementATerme : null,
      mode_accouchement: modeAccouchement,
      deroulement_accouchement: deroulementAccouchement,
  
      couleur_bebe_naissance: couleurBebeNaissance,
      cri_naissance: criNaissance,
      sourire_social: sourireSocial !== null ? sourireSocial : null,
      poids_naissance: poidsNaissance !== '' ? Number(poidsNaissance) : null,
      taille_naissance: tailleNaissance !== '' ? Number(tailleNaissance) : null,
      perimetre_cranien: perimetreCranien !== '' ? Number(perimetreCranien) : null,
  
      complications_neonatales: complicationsNeonatales !== null ? complicationsNeonatales : null,
      sejour_couveuse: sejourCouveuse !== null ? sejourCouveuse : null,
      motif_couveuse: motifCouveuse,
      hospitalisation_apres_naissance: hospitalisationApresNaissance !== null ? hospitalisationApresNaissance : null,
      precisions_hospitalisation: precisionsHospitalisation,
      etat_mere_apres_accouchement: etatMereApresAccouchement,
      duree_sejour_maternite: dureeSejourMaternite,
      alimentation_bebe: alimentationBebe,
      frequence_tolérance_alimentation: frequenceTolerenceAlimentation,
      sommeil_bebe: sommeilBebe,
      heures_sommeil_estimees: heuresSommeilEstimees,
      interventions_medicales: interventionsMedicales !== null ? interventionsMedicales : null,
      precisions_interventions: precisionsInterventions,
  
      sourire_social_age: sourireSocialAge,
      tenue_tete_age: tenueTeteAge,
      assise_autonome_age: assiseAutonomeAge,
      marche_age: marcheAge,
      proprete_age: propreteAge,
      motricite_fine_age: motriciteFineAge,
  
      premiers_babillages: premiersBabillages !== null ? premiersBabillages : null,
      premiers_babillages_age: premiersBabillagesAge,
      apparition_premiers_mots: apparitionPremiersMots !== null ? apparitionPremiersMots : null,
      apparition_premiers_mots_age: apparitionPremiersMotsAge,
      assemblage_deux_mots: assemblageDeuxMots !== null ? assemblageDeuxMots : null,
      assemblage_deux_mots_age: assemblageDeuxMotsAge,
      comprehension_verbale: comprehensionVerbale !== null ? comprehensionVerbale : null,
      comprehension_verbale_niveau: comprehensionVerbaleNiveau,
      expression_verbale: expressionVerbale !== null ? expressionVerbale : null,
      expression_verbale_niveau: expressionVerbaleNiveau,
      intelligibilite: intelligibilite,
      gestes_compensation: gestesCompensation !== null ? gestesCompensation : null,
      interet_communication: interetCommunication !== null ? interetCommunication : null,
      langage_actuel: langageActuel,
      langues_exposition: languesExposition,
  
      contact_visuel: contactVisuel,
      relations_sociales: relationsSociales,
      jeu_symbolique: jeuSymbolique !== null ? jeuSymbolique : null,
      frequence_interactions_enfants: frequenceInteractionsEnfants !== null ? frequenceInteractionsEnfants : null,
      qualite_echanges: qualiteEchanges,
      comportements_particuliers: comportementsParticuliers,
  
      etablissement_frequente: etablissementFrequenté,
      niveau_actuel: niveauActuel,
      difficultes_signalees: difficultesSignalees,
      aesh_accompagnement: aeshAccompagnement !== null ? aeshAccompagnement : null,
  
      antecedents_medicaux: antecedentsMedicaux,
      orl: orl,
      neurologiques: neurologiques,
      allergies: allergies !== null ? allergies : null,
      asthme: asthme !== null ? asthme : null,
      epilepsie: epilepsie !== null ? epilepsie : null,
      autres_maladies: autresMaladies,
      medicament_actuel: medicamentActuel,
  
      remarques_complementaires: remarquesComplementaires,
      // a revoir!!! je dois l'adapter en fonction du format attendu par ta backend (exemples)
      examens: examens.map((ex) => ({
        
        type: ex.type,
        // Pour les fichiers, il faut gérer upload séparé ou autre méthode !!!
        file: undefined,
      }) 
    ), 
      
      lettres: lettres, // suppose tableau de strings!!
    };
 
    // Remplissage des sous-objets troubles à partir du tableau troubles
    troubles.forEach((trouble) => {
      switch (trouble.type) {
        case 'Dyslexie':
          payload.dyslexie_info = {
            gravite_Dyslexi: trouble.dyslexieFrequenceLecture || '',
            observations: trouble.dyslexieComprehension || '',
          };
          break;
        case 'Bégaiement':
          payload.begaiement_info = {
            type_begaiement: trouble.begaiementSituations || '',
            frequence_begaiement: trouble.begaiementFrequenceBlocage || '',
          };
          break;
        case 'Retard de langage':
          payload.retard_langage_info = {
            type_retard: trouble.troubleLangageComprehension || '',
            frequence_retard: trouble.troubleLangageProduction || '',
          };
          break;
        // Ajoute les autres cas troubles si nécessaire
        default:
          break;
      }
    });
  
    try {
      if (isEditing) {
        await medicalRecordsService.updateMedicalRecord(dossier.id, payload);
        alert('Dossier médical modifié avec succès !');
      } else {
        await medicalRecordsService.createMedicalRecord(payload);
        alert('Dossier médical créé avec succès !');
      }
      navigate('/dashboard/patients-list');
    } catch (error: any) {
      alert('Erreur lors de la sauvegarde');
      console.error(error);
    }
  };
  // Fonctions pour upload de fichier
  const handleUploadExamen = async (file: File) => {
    try {
      const uploaded = await medicalRecordsService.uploadFile(dossier.id, file, '', 'examen');
      const newEntry: FileItem = {
        id: Number(uploaded.id), // Ensure id is converted to number
        type: uploaded.file_type,
        file: null,
        url: uploaded.file,
        dateAjout: uploaded.uploaded_at,
      };
      setExamens(prev => [...prev, newEntry]);
      console.log('Examen uploaded successfully:', newEntry);

    } catch (error) {
      console.error('Erreur upload examen', error);
    }
  };
  

  const handleUploadLettre = async (file: File) => {
    try {
      const uploaded = await medicalRecordsService.uploadFile(dossier.id, file, '', 'lettre');
      const newEntry = {
        id: Number(uploaded.id), // Convert id to number
        type: uploaded.file_type,
        file: null,
        url: uploaded.file,
        dateAjout: uploaded.uploaded_at,
      };
      setLettres(prev => [...prev, newEntry]);
    } catch (error) {
      console.error('Erreur upload lettre', error);
    }
  };

  const handleRemoveExamen = async (id: number) => {
    try {
      await medicalRecordsService.deleteFile(id);
      setExamens(prev => prev.filter(ex => ex.id !== id));
      console.log('Examen supprimé avec succès');
    } catch (error) {
      console.error('Erreur suppression examen', error);
    }
  };

  const handleRemoveLettre = async (id: number) => {
    try {
      await medicalRecordsService.deleteFile(id);
      setLettres(prev => prev.filter(l => l.id !== id));
    } catch (error) {
      console.error('Erreur suppression lettre', error);
    }
  };
// ------------------ Rendu -----------------------
  return (
    <div className="space-y-6 mt-16">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          icon={<ArrowLeft size={18} />}
          onClick={() => navigate('/dashboard/patients-list')}
        >
          Retour
        </Button>
        <h2 className="text-2xl font-bold text-gray-900">Nouveau Dossier Médical</h2>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto max-h-[80vh]">
          <PatientSelect
            patientsOptions={patientsOptions}
            selectedPatient={selectedPatient}
            onChange={setSelectedPatient}
            error={errors.patient}
            loading={loading}
            /* placeholder="Recherchez un patient..."
            noOptionsMessage={() => "Aucun patient trouvé"} */
            /* isClearable={!isDisabled} */
            isDisabled={isDisabled}
          />

          <div className="border p-6 rounded bg-gray-50 space-y-6">
            <Tabs defaultValue="anamnese">
              <TabsList className="flex space-x-4 border-b mb-4">
                <TabsTrigger value="anamnese">Anamnèse</TabsTrigger>
                <TabsTrigger value="examens">Tests complémentaires</TabsTrigger>
                <TabsTrigger value="lettres">Lettre d'orientation</TabsTrigger>
              </TabsList>

              {/* Onglet ANAMNESE */}
              <TabsContent value="anamnese" className="pt-4">
                {/* Section 1 : Informations générales */}
                
                <CollapsibleSection title="1. Informations générales">

                  <div className="grid grid-cols-1 md:grid-cols-2 sm:grid-cols-1 gap-6">
                    {/* Colonne gauche : INPUTS */}
                    <div className="space-y-4">
                      {/* Profession */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Profession / Scolarité
                        </label>
                        <Input
                          value={professionScolarite}
                          onChange={(e) => setProfessionScolarite(e.target.value)}
                        />
                      </div>

                      {/* Orientation */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Qui vous a orienté vers l'orthophonie&nbsp;?
                        </label>
                        <Input
                          value={orientationOrthophonie}
                          onChange={(e) => setOrientationOrthophonie(e.target.value)}
                        />
                      </div>

                      {/* Motif de consultation */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Motif de consultation
                        </label>
                        <Textarea
                          value={motifConsultation}
                          onChange={(e) => setMotifConsultation(e.target.value)}
                          rows={3}
                        />
                      </div>
                      {/* Tentatives de remédiation */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Avez-vous déjà tenté quelque chose pour y remédier&nbsp;?
                        </label>
                        <Textarea
                          value={tentativesRemediation}
                          onChange={(e) => setTentativesRemediation(e.target.value)}
                          rows={3}
                        />
                      </div>
                      
                    </div>
                    

                    {/* Colonne droite : TEXTAREAS */}
                    <div className="space-y-4">
                      {/* Personnes présentes */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Personnes présentes à l'entretien
                        </label>
                        <Input
                          value={personnesPresentes}
                          onChange={(e) => setPersonnesPresentes(e.target.value)}
                        />
                      </div>

                      {/* Date début difficultés */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Depuis quand avez-vous remarqué ces difficultés&nbsp;?
                        </label>
                        <Input
                          type="date"
                          value={dateDebutDifficultes || ""}
                          onChange={(e) => setDateDebutDifficultes(e.target.value)}
                        />
                      </div>
                      


                      {/* Problème principal */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Problème principal selon vous
                        </label>
                        <Textarea
                          value={problemePrincipal}
                          onChange={(e) => setProblemePrincipal(e.target.value)}
                          rows={3}
                        />
                      </div>
                    </div>
                  </div>
                </CollapsibleSection>

                {/* Section 2 */}
                <CollapsibleSection title="2. Cadre familial et social">


                  <div className="grid grid-cols-1 md:grid-cols-2  sm:grid-cols-1 gap-6">

                    {/* --- COLONNE GAUCHE : INPUTS SIMPLES --- */}
                    <div className="space-y-4">
                      {/* Nom du père */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Nom du père
                        </label>
                        {/* Champ texte pour le nom du père */}
                        <Input
                          value={nomPere}
                          onChange={e => setNomPere(e.target.value)}
                        />
                      </div>

                      {/* Âge du père */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Âge du père
                        </label>
                        {/* Champ numérique pour l'âge */}
                        <Input
                          type="number"
                          min={0}
                          value={agePere}
                          onChange={e => setAgePere(e.target.value ? parseInt(e.target.value) : '')}
                        />
                      </div>

                      

                      {/* Nom de la mère */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Nom de la mère
                        </label>
                        <Input
                          value={nomMere}
                          onChange={e => setNomMere(e.target.value)}
                        />
                      </div>

                      {/* Âge de la mère */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Âge de la mère
                        </label>
                        <Input
                          type="number"
                          min={0}
                          value={ageMere}
                          onChange={e => setAgeMere(e.target.value ? parseInt(e.target.value) : '')}
                        />
                      </div>
                      

                      {/* Téléphone des parents */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Téléphone des parents
                        </label>
                        <Input
                          value={telephoneParents}
                          onChange={e => setTelephoneParents(e.target.value)}
                        />
                      </div>

                      {/* Situation familiale actuelle */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Situation familiale actuelle
                        </label>
                        {/* Liste déroulante pour choisir la situation familiale */}
                        <Select
                          options={situationFamilialeOptions}
                          value={situationFamilialeOptions.find(opt => opt.value === situationFamiliale) || null}
                          onChange={opt => setSituationFamiliale(opt ? opt.value : '')}
                          placeholder="Sélectionner"
                          classNamePrefix="react-select"
                          isClearable
                        />
                      </div>
                      

                      {/* Rang de l'enfant dans la fratrie */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Rang de l'enfant dans la fratrie
                        </label>
                        <Input
                          value={rangEnfant}
                          onChange={e => setRangEnfant(e.target.value)}
                        />
                      </div>

                      {/* Langues parlées au quotidien */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Langue(s) parlée(s) au quotidien
                        </label>
                        <Input
                          value={languesQuotidien}
                          onChange={e => setLanguesQuotidien(e.target.value)}
                        />
                      </div>

                      {/* Langue maternelle */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Langue maternelle
                        </label>
                        <Input
                          value={langueMaternelle}
                          onChange={e => setLangueMaternelle(e.target.value)}
                        />
                      </div>

                      

                    </div>  
                    {/* --- COLONNE DROITE : TEXTAREA et SELECT --- */}
                    <div className="space-y-4">

                      {/* Situation familiale actuelle : menu déroulant */}
                      {/* Groupe sanguin du père */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Groupe sanguin du père
                        </label>
                        {/* Texte libre pour groupe sanguin */}
                        <Input
                          value={groupeSanguinPere}
                          onChange={e => setGroupeSanguinPere(e.target.value)}
                        />
                      </div>

                      {/* Profession du père */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Profession du père
                        </label>
                        <Input
                          value={professionPere}
                          onChange={e => setProfessionPere(e.target.value)}
                        />
                      </div>

                      {/* Groupe sanguin de la mère */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Groupe sanguin de la mère
                        </label>
                        <Input
                          value={groupeSanguinMere}
                          onChange={e => setGroupeSanguinMere(e.target.value)}
                        />
                      </div>

                      {/* Profession de la mère */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Profession de la mère
                        </label>
                        <Input
                          value={professionMere}
                          onChange={e => setProfessionMere(e.target.value)}
                        />
                      </div>
                      {/* Lien de parenté entre les parents */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Lien de parenté entre les parents
                        </label>
                        <Input
                          value={lienParental}
                          onChange={e => setLienParental(e.target.value)}
                        />
                      </div>

                      

                      {/* Champ spécifique si la situation familiale est "autre" */}
                      {situationFamiliale === 'autre' && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Autre situation familiale
                          </label>
                          {/* Saisie texte libre pour le cas particulier */}
                          <Input
                            value={situationFamilialeAutre}
                            onChange={e => setSituationFamilialeAutre(e.target.value)}
                          />
                        </div>
                      )}
                      
                      {/* Avec qui l'enfant vit-il au quotidien : menu déroulant */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Avec qui l'enfant vit-il au quotidien ?
                        </label>
                        {/* Sélection du responsable principal */}
                        <Select
                          options={personnesQuotidienOptions}
                          value={personnesQuotidienOptions.find(opt => opt.value === personnesQuotidien) || null}
                          onChange={opt => setPersonnesQuotidien(opt ? opt.value : '')}
                          placeholder="Sélectionner"
                          classNamePrefix="react-select"
                          isClearable
                        />
                      </div>
                      
                      {/* Langues utilisées à la maison */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Langue(s) utilisées à la maison
                        </label>
                        <Input
                          value={languesMaison}
                          onChange={e => setLanguesMaison(e.target.value)}
                        />
                      </div>

                      {/* Mode de garde actuel ou passé */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Mode de garde actuel ou passé
                        </label>
                        <Input
                          value={modeGarde}
                          onChange={e => setModeGarde(e.target.value)}
                        />
                      </div>

                    </div>
                  </div>
                  {/* Grille dédiée pour aligner antécédents et fratrie côte à côte */}
                  <div className="grid grid-cols-1 md:grid-cols-2 sm:grid-cols-1 gap-6">
                    {/* Antécédents familiaux */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Antécédents familiaux de maladies génétiques ou handicaps
                      </label>
                      <Textarea
                        value={antecedentsFamiliaux}
                        onChange={e => setAntecedentsFamiliaux(e.target.value)}
                        rows={4}
                      />
                    </div>
                    {/* Fratrie */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Fratrie (prénoms et âges)
                      </label>
                      <Textarea
                        value={fratrie}
                        onChange={e => setFratrie(e.target.value)}
                        rows={4}
                      />
                    </div>
                  </div>
                </CollapsibleSection>

                {/* Section 3 */}

                <CollapsibleSection title="3. Antécédents médicaux">
                  <div className="grid grid-cols-1 md:grid-cols-2 sm:grid-cols-1 gap-6">
                    {/* Grossesse désirée */}
                    <div>
                      <span className="block text-sm font-medium text-gray-700 mb-1">Grossesse désirée ?</span>
                      <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                        <input type="checkbox" checked={grossesseDesiree === true} onChange={() => setGrossesseDesiree(grossesseDesiree !== true ? true : null)} />
                        <span>Oui</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={grossesseDesiree === false} onChange={() => setGrossesseDesiree(grossesseDesiree !== false ? false : null)} />
                        <span>Non</span>
                      </label>
                    </div>

                  {/* Sexe de l'enfant désiré */}
                  <div>
                    <span className="block text-sm font-medium text-gray-700 mb-1">Sexe de l'enfant désiré ?</span>
                    <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                      <input type="checkbox" checked={sexeDesire === true} onChange={() => setSexeDesire(sexeDesire !== true ? true : null)} />
                      <span>Oui</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={sexeDesire === false} onChange={() => setSexeDesire(sexeDesire !== false ? false : null)} />
                      <span>Non</span>
                    </label>
                  </div>

                  {/* Type de grossesse */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type de grossesse</label>
                    <Input value={typeGrossesse} onChange={e => setTypeGrossesse(e.target.value)} />
                  </div>

                  {/* Durée de la grossesse */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Durée de la grossesse</label>
                    <Input value={dureeGrossesse} onChange={e => setDureeGrossesse(e.target.value)} />
                  </div>

                  {/* Précisions sur la grossesse */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Précisions sur la grossesse</label>
                    <Textarea value={precisionsGrossesse} onChange={e => setPrecisionsGrossesse(e.target.value)} rows={4} />
                  </div>

                  {/* Maladies contractées pendant la grossesse */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Maladies contractées pendant la grossesse</label>
                    <Textarea value={maladiesGrossesse} onChange={e => setMaladiesGrossesse(e.target.value)} rows={4} />
                  </div>

                  {/* Prise de médicaments pendant la grossesse */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Prise de médicaments pendant la grossesse</label>
                    <Textarea value={medicamentsGrossesse} onChange={e => setMedicamentsGrossesse(e.target.value)} rows={4} />
                  </div>

                  {/* Suivi médical régulier pendant la grossesse */}
                  <div>
                    <span className="block text-sm font-medium text-gray-700 mb-1">Suivi médical régulier pendant la grossesse</span>
                    <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                      <input type="checkbox" checked={suiviMedicalGrossesse === true} onChange={() => setSuiviMedicalGrossesse(suiviMedicalGrossesse !== true ? true : null)} />
                      <span>Oui</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={suiviMedicalGrossesse === false} onChange={() => setSuiviMedicalGrossesse(suiviMedicalGrossesse !== false ? false : null)} />
                      <span>Non</span>
                    </label>
                  </div>
                  {/* Accouchement à terme */}
                  <div>
                    <span className="block text-sm font-medium text-gray-700 mb-1">Accouchement à terme ?</span>
                    <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                      <input type="checkbox" checked={accouchementATerme === true} onChange={() => setAccouchementATerme(accouchementATerme !== true ? true : null)} />
                      <span>Oui</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={accouchementATerme === false} onChange={() => setAccouchementATerme(accouchementATerme !== false ? false : null)} />
                      <span>Non</span>
                    </label>
                  </div>

                  {/* Mode d'accouchement */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mode d'accouchement</label>
                    <Select
                      options={modeAccouchementOptions}
                      value={modeAccouchementOptions.find(opt => opt.value === modeAccouchement) || null}
                      onChange={(option) => setModeAccouchement(option ? option.value : '')}
                      placeholder="Sélectionner"
                      classNamePrefix="react-select"
                      isClearable
                    />
                  </div>

                  {/* Déroulement de l'accouchement */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Déroulement de l'accouchement</label>
                    <Select
                      options={deroulementAccouchementOptions}
                      value={deroulementAccouchementOptions.find(opt => opt.value === deroulementAccouchement) || null}
                      onChange={(option) => setDeroulementAccouchement(option ? option.value : '')}
                      placeholder="Sélectionner"
                      classNamePrefix="react-select"
                      isClearable
                    />
                  </div>

                  {/* Couleur du bébé à la naissance */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Couleur du bébé à la naissance</label>
                    <Input value={couleurBebeNaissance} onChange={e => setCouleurBebeNaissance(e.target.value)} />
                  </div>

                  {/* Cri de naissance */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cri de naissance</label>
                    <Select
                      options={criNaissanceOptions}
                      value={criNaissanceOptions.find(opt => opt.value === criNaissance) || null}
                      onChange={(option) => setCriNaissance(option ? option.value : '')}
                      placeholder="Sélectionner"
                      classNamePrefix="react-select"
                      isClearable
                    />
                  </div>

                  {/* Sourire social présent ? */}
                  <div>
                    <span className="block text-sm font-medium text-gray-700 mb-1">Sourire social présent ?</span>
                    <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                      <input type="checkbox" checked={sourireSocial === true} onChange={() => setSourireSocial(sourireSocial !== true ? true : null)} />
                      <span>Oui</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={sourireSocial === false} onChange={() => setSourireSocial(sourireSocial !== false ? false : null)} />
                      <span>Non</span>
                    </label>
                  </div>

                  {/* Poids, taille, périmètre crânien */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Poids à la naissance (g)</label>
                    <Input type="number" min={0} value={poidsNaissance} onChange={e => setPoidsNaissance(e.target.value ? parseFloat(e.target.value) : '')} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Taille à la naissance (cm)</label>
                    <Input type="number" min={0} value={tailleNaissance} onChange={e => setTailleNaissance(e.target.value ? parseFloat(e.target.value) : '')} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Périmètre crânien (cm)</label>
                    <Input type="number" min={0} value={perimetreCranien} onChange={e => setPerimetreCranien(e.target.value ? parseFloat(e.target.value) : '')} />
                  </div>

                  {/* Complications néonatales */}
                  <div>
                    <span className="block text-sm font-medium text-gray-700 mb-1">Complications néonatales ?</span>
                    <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                      <input type="checkbox" checked={complicationsNeonatales === true} onChange={() => setComplicationsNeonatales(complicationsNeonatales !== true ? true : null)} />
                      <span>Oui</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={complicationsNeonatales === false} onChange={() => setComplicationsNeonatales(complicationsNeonatales !== false ? false : null)} />
                      <span>Non</span>
                    </label>
                  </div>

                  {/* Séjour en couveuse */}
                  <div>
                    <span className="block text-sm font-medium text-gray-700 mb-1">Séjour en couveuse ?</span>
                    <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                      <input type="checkbox" checked={sejourCouveuse === true} onChange={() => setSejourCouveuse(sejourCouveuse !== true ? true : null)} />
                      <span>Oui</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={sejourCouveuse === false} onChange={() => setSejourCouveuse(sejourCouveuse !== false ? false : null)} />
                      <span>Non</span>
                    </label>
                  </div>
                  {sejourCouveuse && (
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Motif du séjour en couveuse
                      </label>
                      <Textarea value={motifCouveuse} onChange={e => setMotifCouveuse(e.target.value)} rows={4} />
                    </div>
                  )}

                  {/* Hospitalisation après naissance */}
                  <div>
                    <span className="block text-sm font-medium text-gray-700 mb-1">Hospitalisation après la naissance ?</span>
                    <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                      <input type="checkbox" checked={hospitalisationApresNaissance === true} onChange={() => setHospitalisationApresNaissance(hospitalisationApresNaissance !== true ? true : null)} />
                      <span>Oui</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={hospitalisationApresNaissance === false} onChange={() => setHospitalisationApresNaissance(hospitalisationApresNaissance !== false ? false : null)} />
                      <span>Non</span>
                    </label>
                  </div>
                  {hospitalisationApresNaissance && (
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Précisions sur l'hospitalisation
                      </label>
                      <Textarea value={precisionsHospitalisation} onChange={e => setPrecisionsHospitalisation(e.target.value)} rows={4} />
                    </div>
                  )}

                  {/* État de la mère après accouchement */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">État de la mère après l'accouchement</label>
                    <Select
                      options={etatMereApresAccouchementOptions}
                      value={etatMereApresAccouchementOptions.find(opt => opt.value === etatMereApresAccouchement) || null}
                      onChange={(option) => setEtatMereApresAccouchement(option ? option.value : '')}
                      placeholder="Sélectionner"
                      classNamePrefix="react-select"
                      isClearable
                    />
                  </div>
                  {/* Durée du séjour à la maternité */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Durée du séjour à la maternité</label>
                    <Input value={dureeSejourMaternite} onChange={e => setDureeSejourMaternite(e.target.value)} />
                  </div>
                  {/* Alimentation du bébé */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Alimentation du bébé</label>
                    <Select
                      options={alimentationBebeOptions}
                      value={alimentationBebeOptions.find(opt => opt.value === alimentationBebe) || null}
                      onChange={(option) => setAlimentationBebe(option ? option.value : '')}
                      placeholder="Sélectionner"
                      classNamePrefix="react-select"
                      isClearable
                    />
                  </div>
                  {/* Fréquence/tolérance de l'alimentation */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fréquence et tolérance de l'alimentation</label>
                    <Textarea value={frequenceTolerenceAlimentation} onChange={e => setFrequenceTolerenceAlimentation(e.target.value)} rows={4} />
                  </div>
                  {/* Sommeil du bébé */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Sommeil du bébé</label>
                    <Select
                      options={sommeilBebeOptions}
                      value={sommeilBebeOptions.find(opt => opt.value === sommeilBebe) || null}
                      onChange={(option) => setSommeilBebe(option ? option.value : '')}
                      placeholder="Sélectionner"
                      classNamePrefix="react-select"
                      isClearable
                    />
                  </div>
                  {/* Heures de sommeil estimées */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Heures de sommeil estimées</label>
                    <Input value={heuresSommeilEstimees} onChange={e => setHeuresSommeilEstimees(e.target.value)} />
                  </div>

                  {/* Interventions médicales */}
                  <div>
                    <span className="block text-sm font-medium text-gray-700 mb-1">Interventions médicales ?</span>
                    <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                      <input type="checkbox" checked={interventionsMedicales === true} onChange={() => setInterventionsMedicales(interventionsMedicales !== true ? true : null)} />
                      <span>Oui</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={interventionsMedicales === false} onChange={() => setInterventionsMedicales(interventionsMedicales !== false ? false : null)} />
                      <span>Non</span>
                    </label>
                  </div>
                  {interventionsMedicales && (
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Précisions sur les interventions médicales
                      </label>
                      <Textarea value={precisionsInterventions} onChange={e => setPrecisionsInterventions(e.target.value)} rows={4} />
                    </div>
                  )}

                </div>
                </CollapsibleSection>


                {/* Section 4 */}
                <CollapsibleSection title="4. Développement psychomoteur">
                  <div className="grid grid-cols-1 md:grid-cols-2 sm:grid-cols-1 gap-6">
                    {/* Âge d'acquisition du sourire social */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Âge d'acquisition du sourire social
                      </label>
                      <Input
                        value={sourireSocialAge}
                        onChange={e => setSourireSocialAge(e.target.value)}
                      />
                    </div>
                    {/* Âge d'acquisition de la tenue de tête */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Âge d'acquisition de la tenue de tête
                      </label>
                      <Input
                        value={tenueTeteAge}
                        onChange={e => setTenueTeteAge(e.target.value)}
                      />
                    </div>
                    {/* Âge d'acquisition de l'assise autonome */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Âge d'acquisition de l'assise autonome
                      </label>
                      <Input
                        value={assiseAutonomeAge}
                        onChange={e => setAssiseAutonomeAge(e.target.value)}
                      />
                    </div>
                    {/* Âge d'acquisition de la marche */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Âge d'acquisition de la marche
                      </label>
                      <Input
                        value={marcheAge}
                        onChange={e => setMarcheAge(e.target.value)}
                      />
                    </div>
                    {/* Âge d'acquisition de la propreté */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Âge d'acquisition de la propreté
                      </label>
                      <Input
                        value={propreteAge}
                        onChange={e => setPropreteAge(e.target.value)}
                      />
                    </div>
                    {/* Âge d'acquisition de la motricité fine */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Âge d'acquisition de la motricité fine
                      </label>
                      <Input
                        value={motriciteFineAge}
                        onChange={e => setMotriciteFineAge(e.target.value)}
                      />
                    </div>
                  </div>
                </CollapsibleSection>

                {/* Section 5 */}
                <CollapsibleSection title="5. Développement du langage">
                  <div className="grid grid-cols-1 md:grid-cols-2 sm:grid-cols-1 gap-6">

                    {/* Premiers babillages */}
                    <div>
                      <span className="block text-sm font-medium text-gray-700 mb-1">Premiers babillages</span>
                      <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                        <input type="checkbox" checked={premiersBabillages === true} onChange={() => setPremiersBabillages(premiersBabillages !== true ? true : null)} />
                        <span>Oui</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={premiersBabillages === false} onChange={() => setPremiersBabillages(premiersBabillages !== false ? false : null)} />
                        <span>Non</span>
                      </label>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Âge des premiers babillages (mois)
                      </label>
                      <Input value={premiersBabillagesAge} onChange={e => setPremiersBabillagesAge(e.target.value)} />
                    </div>

                    {/* Apparition des premiers mots */}
                    <div>
                      <span className="block text-sm font-medium text-gray-700 mb-1">Apparition des premiers mots</span>
                      <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                        <input type="checkbox" checked={apparitionPremiersMots === true} onChange={() => setApparitionPremiersMots(apparitionPremiersMots !== true ? true : null)} />
                        <span>Oui</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={apparitionPremiersMots === false} onChange={() => setApparitionPremiersMots(apparitionPremiersMots !== false ? false : null)} />
                        <span>Non</span>
                      </label>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Âge apparition premiers mots (mois)
                      </label>
                      <Input value={apparitionPremiersMotsAge} onChange={e => setApparitionPremiersMotsAge(e.target.value)} />
                    </div>

                    {/* Assemblage de deux mots */}
                    <div>
                      <span className="block text-sm font-medium text-gray-700 mb-1">Assemblage de deux mots</span>
                      <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                        <input type="checkbox" checked={assemblageDeuxMots === true} onChange={() => setAssemblageDeuxMots(assemblageDeuxMots !== true ? true : null)} />
                        <span>Oui</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={assemblageDeuxMots === false} onChange={() => setAssemblageDeuxMots(assemblageDeuxMots !== false ? false : null)} />
                        <span>Non</span>
                      </label>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Âge assemblage deux mots (mois)
                      </label>
                      <Input value={assemblageDeuxMotsAge} onChange={e => setAssemblageDeuxMotsAge(e.target.value)} />
                    </div>

                    {/* Compréhension verbale */}
                    <div>
                      <span className="block text-sm font-medium text-gray-700 mb-1">Compréhension verbale</span>
                      <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                        <input type="checkbox" checked={comprehensionVerbale === true} onChange={() => setComprehensionVerbale(comprehensionVerbale !== true ? true : null)} />
                        <span>Oui</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={comprehensionVerbale === false} onChange={() => setComprehensionVerbale(comprehensionVerbale !== false ? false : null)} />
                        <span>Non</span>
                      </label>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Niveau compréhension verbale
                      </label>
                      <Select
                        options={comprehensionVerbaleNiveauOptions}
                        value={comprehensionVerbaleNiveauOptions.find(opt => opt.value === String(comprehensionVerbale)) || null}
                        onChange={(option) => setComprehensionVerbaleNiveau(option ? option.value : '')}
                        placeholder="Sélectionner"
                        classNamePrefix="react-select"
                        isClearable
                      />
                    </div>

                    {/* Expression verbale */}
                    <div>
                      <span className="block text-sm font-medium text-gray-700 mb-1">Expression verbale</span>
                      <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                        <input type="checkbox" checked={expressionVerbale === true} onChange={() => setExpressionVerbale(expressionVerbale !== true ? true : null)} />
                        <span>Oui</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={expressionVerbale === false} onChange={() => setExpressionVerbale(expressionVerbale !== false ? false : null)} />
                        <span>Non</span>
                      </label>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Niveau expression verbale
                      </label>
                      <Select
                        options={expressionVerbaleNiveauOptions}
                        value={expressionVerbaleNiveauOptions.find(opt => opt.value === expressionVerbaleNiveau) || null}
                        onChange={(option) => setExpressionVerbaleNiveau(option ? option.value : '')}
                        placeholder="Sélectionner"
                        classNamePrefix="react-select"
                        isClearable
                      />
                    </div>

                    {/* Intelligibilité */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Intelligibilité</label>
                      <Select
                        options={intelligibiliteOptions}
                        value={intelligibiliteOptions.find(opt => opt.value === intelligibilite) || null}
                        onChange={(option) => setIntelligibilite(option ? option.value : '')}
                        placeholder="Sélectionner"
                        classNamePrefix="react-select"
                        isClearable
                      />
                    </div>
                    <div>
                      {/* Utilise-t-il des gestes pour compenser ? */}
                      <span className="block text-sm font-medium text-gray-700 mb-1">Utilise-t-il des gestes pour compenser ?</span>
                      <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                        <input type="checkbox" checked={gestesCompensation === true} onChange={() => setGestesCompensation(gestesCompensation !== true ? true : null)} />
                        <span>Oui</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={gestesCompensation === false} onChange={() => setGestesCompensation(gestesCompensation !== false ? false : null)} />
                        <span>Non</span>
                      </label>
                    </div>

                    {/* Montre-t-il de l'intérêt pour la communication ? */}
                    <div>
                      <span className="block text-sm font-medium text-gray-700 mb-1">Montre-t-il de l'intérêt pour la communication ?</span>
                      <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                        <input type="checkbox" checked={interetCommunication === true} onChange={() => setInteretCommunication(interetCommunication !== true ? true : null)} />
                        <span>Oui</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={interetCommunication === false} onChange={() => setInteretCommunication(interetCommunication !== false ? false : null)} />
                        <span>Non</span>
                      </label>
                    </div>

                    {/* Langage actuel */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Langage actuel</label>
                      <Select
                        options={langageActuelOptions}
                        value={langageActuelOptions.find(opt => opt.value === langageActuel) || null}
                        onChange={(option) => setLangageActuel(option ? option.value : '')}
                        placeholder="Sélectionner"
                        classNamePrefix="react-select"
                        isClearable
                      />
                    </div>

                    {/* Langue(s) d'exposition */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Langue(s) d'exposition</label>
                      <Input value={languesExposition} onChange={e => setLanguesExposition(e.target.value)} />
                    </div>

                  </div>
                </CollapsibleSection>

                {/* Section 6 */}
                <CollapsibleSection title="6. Comportement / Socialisation">
                  <div className="grid grid-cols-1 md:grid-cols-2 sm:grid-cols-1 gap-6">
                    {/* Contact visuel */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Contact visuel</label>
                      <Select
                        options={contactVisuelOptions}
                        value={contactVisuelOptions.find(opt => opt.value === contactVisuel) || null}
                        onChange={(option) => setContactVisuel(option ? option.value : '')}
                        placeholder="Sélectionner"
                        classNamePrefix="react-select"
                        isClearable
                      />
                    </div>

                    {/* Relations sociales */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Relations sociales</label>
                      <Select
                        options={relationsSocialesOptions}
                        value={relationsSocialesOptions.find(opt => opt.value === relationsSociales) || null}
                        onChange={(option) => setRelationsSociales(option ? option.value : '')}
                        placeholder="Sélectionner"
                        classNamePrefix="react-select"
                        isClearable
                      />
                    </div>

                    {/* Jeu symbolique */}
                    <div className="col-span-1">
                      <span className="block text-sm font-medium text-gray-700 mb-1">Jeu symbolique (faire semblant)</span>
                      <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                        <input
                          type="checkbox"
                          checked={jeuSymbolique === true}
                          onChange={() => setJeuSymbolique(jeuSymbolique !== true ? true : null)}
                        />
                        <span>Oui</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={jeuSymbolique === false}
                          onChange={() => setJeuSymbolique(jeuSymbolique !== false ? false : null)}
                        />
                        <span>Non</span>
                      </label>
                    </div>

                    {/* Fréquence des interactions avec d'autres enfants */}
                    <div className="col-span-1">
                      <span className="block text-sm font-medium text-gray-700 mb-1">Fréquence des interactions avec d'autres enfants</span>
                      <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                        <input
                          type="checkbox"
                          checked={frequenceInteractionsEnfants === true}
                          onChange={() => setFrequenceInteractionsEnfants(frequenceInteractionsEnfants !== true ? true : null)}
                        />
                        <span>Oui</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={frequenceInteractionsEnfants === false}
                          onChange={() => setFrequenceInteractionsEnfants(frequenceInteractionsEnfants !== false ? false : null)}
                        />
                        <span>Non</span>
                      </label>
                    </div>

                    {/* Qualité des échanges */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Qualité des échanges</label>
                      <Textarea
                        value={qualiteEchanges}
                        onChange={e => setQualiteEchanges(e.target.value)}
                        rows={4}
                      />
                    </div>

                    {/* Comportements particuliers observés */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Comportements particuliers observés</label>
                      <Textarea
                        value={comportementsParticuliers}
                        onChange={e => setComportementsParticuliers(e.target.value)}
                        rows={4}
                      />
                    </div>
                  </div>
                </CollapsibleSection>

                {/* Section 7 */}
                <CollapsibleSection title="7. Scolarité">
                  <div className="grid grid-cols-1 md:grid-cols-2 sm:grid-cols-1 gap-6">

                    {/* Établissement fréquenté */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Établissement fréquenté
                      </label>
                      <Input
                        value={etablissementFrequenté}
                        onChange={e => setEtablissementFrequenté(e.target.value)}
                      />
                    </div>

                    {/* Niveau actuel */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Niveau actuel
                      </label>
                      <Input
                        value={niveauActuel}
                        onChange={e => setNiveauActuel(e.target.value)}
                      />
                    </div>

                    {/* Difficultés signalées par l'enseignant */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Difficultés signalées par l'enseignant
                      </label>
                      <Textarea
                        value={difficultesSignalees}
                        onChange={e => setDifficultesSignalees(e.target.value)}
                        rows={4}
                      />
                    </div>

                    {/* AESH / Accompagnement scolaire */}
                    <div className="md:col-span-2">
                      <span className="block text-sm font-medium text-gray-700 mb-1">
                        AESH / Accompagnement scolaire
                      </span>
                      <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                        <input
                          type="checkbox"
                          checked={aeshAccompagnement === true}
                          onChange={() => setAeshAccompagnement(aeshAccompagnement !== true ? true : null)}
                        />
                        <span>Oui</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={aeshAccompagnement === false}
                          onChange={() => setAeshAccompagnement(aeshAccompagnement !== false ? false : null)}
                        />
                        <span>Non</span>
                      </label>
                    </div>

                  </div>
                </CollapsibleSection>

                {/* Section 8. Santé générale */}
                <CollapsibleSection title="8. Santé générale">

                  <div className="grid grid-cols-1 md:grid-cols-2 sm:grid-cols-1 gap-6">
                    {/* Antécédents médicaux */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Antécédents médicaux</label>
                      <Textarea
                        value={antecedentsMedicaux}
                        onChange={e => setAntecedentsMedicaux(e.target.value)}
                        rows={4}
                      />
                    </div>

                    {/* ORL (otites, pose d'aérateurs...) */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">ORL (otites, pose d'aérateurs...)</label>
                      <Textarea
                        value={orl}
                        onChange={e => setOrl(e.target.value)}
                        rows={4}
                      />
                    </div>

                    {/* Neurologiques */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Neurologiques</label>
                      <Textarea
                        value={neurologiques}
                        onChange={e => setNeurologiques(e.target.value)}
                        rows={4}
                      />
                    </div>

                    {/* Autres maladies */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Autres maladies</label>
                      <Textarea
                        value={autresMaladies}
                        onChange={e => setAutresMaladies(e.target.value)}
                        rows={4}
                      />
                    </div>

                    {/* Allergies */}
                    <div>
                      <span className="block text-sm font-medium text-gray-700 mb-1">Allergies</span>
                      <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                        <input
                          type="checkbox"
                          checked={allergies === true}
                          onChange={() => setAllergies(allergies !== true ? true : null)}
                        />
                        <span>Oui</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={allergies === false}
                          onChange={() => setAllergies(allergies !== false ? false : null)}
                        />
                        <span>Non</span>
                      </label>
                    </div>

                    {/* Asthme */}
                    <div>
                      <span className="block text-sm font-medium text-gray-700 mb-1">Asthme</span>
                      <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                        <input
                          type="checkbox"
                          checked={asthme === true}
                          onChange={() => setAsthme(asthme !== true ? true : null)}
                        />
                        <span>Oui</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={asthme === false}
                          onChange={() => setAsthme(asthme !== false ? false : null)}
                        />
                        <span>Non</span>
                      </label>
                    </div>

                    {/* Épilepsie */}
                    <div>
                      <span className="block text-sm font-medium text-gray-700 mb-1">Épilepsie</span>
                      <label className="inline-flex items-center gap-2 cursor-pointer mr-8">
                        <input
                          type="checkbox"
                          checked={epilepsie === true}
                          onChange={() => setEpilepsie(epilepsie !== true ? true : null)}
                        />
                        <span>Oui</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={epilepsie === false}
                          onChange={() => setEpilepsie(epilepsie !== false ? false : null)}
                        />
                        <span>Non</span>
                      </label>
                    </div>

                    {/* Médication actuelle */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Médication actuelle</label>
                      <Textarea
                        value={medicamentActuel}
                        onChange={e => setMedicamentActuel(e.target.value)}
                        rows={4}
                      />
                    </div>
                  </div>
                </CollapsibleSection>
                
                {/* Section Troubles - Nouvelle version dynamique */}
                <CollapsibleSection title="9. Troubles">
                  <TroubleSection 
                    troubles={troubles}
                    onTroublesChange={setTroubles}
                  />
                </CollapsibleSection>


                {/* Section Remarques complémentaires */}
                <CollapsibleSection title="Remarques complémentaires">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Remarques complémentaires</label>
                    <Textarea
                      value={remarquesComplementaires}
                      onChange={e => setRemarquesComplementaires(e.target.value)}
                      rows={4}
                    />
                  </div>
                </CollapsibleSection>

                

              </TabsContent>

              {/* Onglet TESTS COMPLEMENTAIRES */}
              <TabsContent value="examens" className="pt-4">
                <ExamenComplementaireUpload
                  examens={examens}
                  onExamensChange={setExamens}
                  onUpload={handleUploadExamen}
                  //onRemove={handleRemoveExamen}
                  //isEditing={isEditing}

                />
              </TabsContent>

              {/* Onglet LETTRE DE RECOMMANDATION */}
              <TabsContent value="lettres" className="pt-4">
                <LettreOrientationUpload
                  lettres={lettres.map((lettre, index) => ({
                    id: index,
                    type: 'lettre',
                    file: null, // Ensure file is null or a valid File object
                    url: lettre.url,
                    dateAjout: undefined,
                  }))}
                  onLettresChange={setLettres}
                  onUpload={handleUploadLettre}
                />
              </TabsContent>
            </Tabs>
          </div>
          
          

          <div className="flex justify-end space-x-3 pt-6 border-t">
            <Button variant="outline" onClick={() => navigate('/dashboard/patients-list')}>Annuler</Button>
            <Button type="submit" variant="primary">
              {isEditing ? 'Mettre à jour' : 'Enregistrer'}
              {/* Enregistrer */}</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddPatientList;