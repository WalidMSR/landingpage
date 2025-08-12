// src/pages/Reports/AddStandardReport.tsx
import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui-ortho/Card';
import { Button } from '../../components/ui-ortho/Button';
import { Input } from '../../components/ui-ortho/Input';
import { Select } from '../../components/ui-ortho/Select';

// (Paste your reportTemplates array and relevant types here or import them)
type ReportType = 'session' | 'standard' | 'diagnostic';
type ReportStatus = 'draft' | 'completed';

interface Patient {
  id: string;
  prenom: string;
  nom: string;
  email?: string;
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


const AddStandardReport: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const standardTemplate = reportTemplates.find(t => t.id === 'standard-template');

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/patients/')
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to fetch patients');
        }
        return res.json();
      })
      .then(data => {
        setPatients(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
        console.error('Erreur chargement patients:', err);
      });

    const today = new Date().toISOString().split('T')[0];
    setFormData(prev => ({ ...prev, date: today }));
  }, []);

  if (!standardTemplate) {
    return <div className="text-red-500">Erreur : Modèle de rapport standard introuvable.</div>;
  }

  const getPatientNameFromId = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    return patient ? `${patient.nom} ${patient.prenom}` : 'Patient inconnu';
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    for (const field of standardTemplate.fields) {
      if (field.required && !formData[field.name]) {
        alert(`Le champ "${field.label}" est requis.`);
        return;
      }
    }

    const { patient, date, ...otherFields } = formData;
    const content = Object.entries(otherFields)
      .map(([key, value]) => `${standardTemplate.fields.find(f => f.name === key)?.label || key}: ${value}`)
      .join('\n');

    const newReportPayload = {
      patient_id: patient,
      type: standardTemplate.type,
      date: date || new Date().toISOString().split('T')[0],
      content: content,
      status: 'draft',
      title: `${standardTemplate.name} - ${getPatientNameFromId(patient)} - ${date}`
    };

    try {
      const res = await fetch('http://127.0.0.1:8000/api/rapports/reports/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReportPayload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || `Erreur HTTP ${res.status}: ${JSON.stringify(errorData)}`);
      }

      const createdReport = await res.json();
      alert('Rapport standard créé avec succès !');
      console.log('Rapport créé:', createdReport);
      navigate('/dashboard/reports');
    } catch (err: any) {
      alert(`Erreur lors de la création du rapport: ${err.message}`);
      console.error('Erreur API:', err);
    }
  };

  const renderFormField = (field: ReportTemplate['fields'][0]) => {
    const value = formData[field.name] || '';

    switch (field.type) {
      case 'select':
        if (field.name === 'patient') {
          if (loading) return <p>Chargement des patients...</p>;
          if (error) return <p className="text-red-500">Erreur: {error}</p>;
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
    return null;
  };

  return (
    <div className="space-y-6 mt-16">
      <div className="flex items-center">
        <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/dashboard/reports')}
            icon={<ArrowLeft size={18} />}
        >
            Retour
        </Button>
        <div className="flex flex-col">
            <h3 className="text-xl font-semibold text-gray-900">
            Nouveau Rapport Standard
            </h3>
            <span className="text-md text-gray-500">
            Compléter le rapport spécialisé pour le diagnostic
            </span>
        </div>
        </div>


      <Card>
        <form onSubmit={handleFormSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {standardTemplate.fields.map(renderFormField)}
          </div>

          <div className="flex justify-end space-x-2 pt-6 border-t">
            <Button variant="outline" onClick={() => navigate('/dashboard/reports')}>
              Annuler
            </Button>
            <Button variant="primary" type="submit">
              Créer le rapport standard
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddStandardReport;
