import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Calendar,
  Stethoscope,
  Clock,
  Target,
  Activity,
  TrendingUp,
  Home,
  FileText,
  User,
  
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui-ortho/Card';
import { Button } from '../../components/ui-ortho/Button';
import { Input }  from '../../components/ui-ortho/Input';
import { Textarea }  from '../../components/ui-ortho/textarea';
import Select from 'react-select';

interface Patient {
  id: string;
  prenom: string;
  nom: string;
  email?: string;
}

const sessionTemplate = [
  { name: 'patient', label: 'Patient', required: true },
  { name: 'date', label: 'Date de la séance', required: true },
  { name: 'subType', label: 'Type de séance', required: true },
  { name: 'duration', label: 'Durée (minutes)', required: true },
  { name: 'objectives', label: 'Objectifs de la séance', required: true },
  { name: 'activities', label: 'Activités réalisées', required: true },
  { name: 'progress', label: 'Progrès observés', required: true },
  { name: 'homework', label: 'Exercices à domicile', required: false },
  { name: 'nextSession', label: 'Prochaine séance', required: false },
  { name: 'notes', label: 'Notes supplémentaires', required: false },
];

const AddSessionReport: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/patients/')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch patients');
        return res.json();
      })
      .then((data) => {
        setPatients(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
        console.error('Erreur chargement patients:', err);
      });

    const today = new Date().toISOString().split('T')[0];
    setFormData((prev) => ({ ...prev, date: today }));
  }, []);

  const getPatientNameFromId = (patientId: string) => {
    const patient = patients.find((p) => p.id === patientId);
    return patient ? `${patient.nom} ${patient.prenom}` : 'Patient inconnu';
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation statique
    for (const champ of sessionTemplate) {
      if (champ.required && !formData[champ.name]) {
        alert(`Le champ "${champ.label}" est requis.`);
        return;
      }

    const content = sessionTemplate
      .filter(f => f.name !== 'patient' && f.name !== 'date') // tu peux adapter si tu veux TOUT inclure/exclure
      .map(f => formData[f.name] ? `${f.label}: ${formData[f.name]}` : null)
      .filter(Boolean)
      .join('\n');
}

    const {
      patient,
      date,
      subType,
      duration,
      objectives,
      activities,
      progress,
      homework,
      nextSession,
      notes,
    } = formData;

    let content =
      `Type de séance: ${subType}\nDurée (minutes): ${duration}\n` +
      `Objectifs de la séance: ${objectives}\nActivités réalisées: ${activities}\n` +
      `Progrès observés: ${progress}\n`;

    if (homework) content += `Exercices à domicile: ${homework}\n`;
    if (nextSession) content += `Prochaine séance: ${nextSession}\n`;
    if (notes) content += `Notes supplémentaires: ${notes}\n`;

    const newReportPayload = {
      patient_id: formData.patient,
      type: 'session',
      date: formData.date || new Date().toISOString().split('T')[0],
      content,
      status: 'draft',
      title: `Rapport de séance - ${getPatientNameFromId(formData.patient)} - ${formData.date}`,
    };

    try {
      const res = await fetch('http://127.0.0.1:8000/api/rapports/reports/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReportPayload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || `Erreur HTTP ${res.status}`);
      }

      const createdReport = await res.json();
      alert('Rapport de séance créé avec succès !');
      console.log('Rapport créé:', createdReport);
      navigate('/dashboard/reports');
    } catch (err: any) {
      alert(`Erreur lors de la création du rapport: ${err.message}`);
      console.error('Erreur API:', err);
    }
  };

  // Options pour le select type de séance
  const sessionTypes = ['Bilan initial', 'Suivi', 'Rééducation'];

  return (
    <div className="space-y-6 mt-16">
      <div className="flex items-center gap-4">
        {/* Titre avec icon */}
        <Button
          variant="ghost"
          icon={<ArrowLeft size={18} />}
          onClick={() => navigate('/dashboard/Reports/')}
        >
          Retour
        </Button>
        <h2 className="text-2xl font-bold text-gray-900">Nouveau rapport de séance</h2>
      </div>
      <form onSubmit={handleFormSubmit} className="space-y-6">
        <Card>
          <div className="border p-6 rounded bg-gray-50 space-y-6">
            <section className="border p-6 rounded bg-gray-50 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 sm:grid-cols-1 gap-6">
                {/* Patient */}
                <div className="space-y-4">
                  <label htmlFor="patient" className="block text-sm font-medium text-gray-700 mb-1">
                    <span className="inline-flex items-center gap-1">
                      <User className="h-4 w-4" /> Patient 
                    </span>
                  </label>
                  <Select
                    inputId="patient"
                    options={patients.map((p) => ({ value: p.id, label: `${p.nom} ${p.prenom}` }))}
                    value={
                      patients.find((p) => p.id === formData.patient)
                        ? {
                            value: formData.patient,
                            label:
                              patients.find((p) => p.id === formData.patient)?.nom +
                              ' ' +
                              patients.find((p) => p.id === formData.patient)?.prenom,
                          }
                        : null
                    }
                    onChange={(opt) => setFormData((prev) => ({ ...prev, patient: opt ? opt.value : '' }))}
                    isClearable={false}
                    placeholder="Sélectionner un patient"
                  />
                </div>

                {/* Date */}
                <div className="space-y-4">
                  <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-4 w-4" /> Date de la séance 
                    </span>
                  </label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date || ''}
                    onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))}
                    // className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                {/* Type de séance */}
                <div className="space-y-4">
                  <label htmlFor="subType" className="block text-sm font-medium text-gray-700 mb-1">
                    <span className="inline-flex items-center gap-1">
                      <Stethoscope className="h-4 w-4" /> Type de séance
                    </span>
                  </label>
                  <Select
                    inputId="subType"
                    options={sessionTypes.map((opt) => ({ value: opt, label: opt }))}
                    value={formData.subType ? { value: formData.subType, label: formData.subType } : null}
                    onChange={(opt) => setFormData((prev) => ({ ...prev, subType: opt ? opt.value : '' }))}
                    isClearable={false}
                    placeholder="Sélectionner le type"
                  />
                </div>

                {/* Durée */}
                <div className="space-y-4">
                  
                  <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-1">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-4 w-4" /> Durée (minutes) 
                    </span>
                  </label>
                  <Input
                    id="duration"
                    type="number"
                    min={1}
                    value={formData.duration || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, duration: e.target.value === '' ? '' : Number(e.target.value) }))
                    }
                    // className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                    // min="1"
                  />
                  
                </div>

              </div>

              <div className="grid grid-cols-1 md:grid-cols-1 sm:grid-cols-1 gap-6">
                      
                {/* Objectifs */}
                <div className="space-y-4">
                  <div className="flex flex-col">
                  <label htmlFor="objectives" className="block text-sm font-medium text-gray-700 mb-1">
                    <span className="inline-flex items-center gap-1">
                      <Target className="h-4 w-4" /> Objectifs de la séance 
                    </span>
                  </label>
                  <Textarea
                    id="objectives"
                    rows={3}
                    value={formData.objectives || ''}
                    onChange={(e) => setFormData((prev) => ({ ...prev, objectives: e.target.value }))}
                    // className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  </div>
                </div>

                {/* Activités */}
                <div className="space-y-4">
                  <div className="flex flex-col">
                  <label htmlFor="activities" className="block text-sm font-medium text-gray-700 mb-1">
                    <span className="inline-flex items-center gap-1">
                      <Activity className="h-4 w-4" /> Activités réalisées 
                    </span>
                  </label>
                  <Textarea
                    id="activities"
                    rows={3}
                    value={formData.activities || ''}
                    onChange={(e) => setFormData((prev) => ({ ...prev, activities: e.target.value }))}
                    // className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  </div>
                </div>

                {/* Progrès */}
                <div className="space-y-4">
                  <div className="flex flex-col">
                  <label htmlFor="progress" className="block text-sm font-medium text-gray-700 mb-1">
                    <span className="inline-flex items-center gap-1">
                      <TrendingUp className="h-4 w-4" /> Progrès observés 
                    </span>
                  </label>
                  <Textarea
                    id="progress"
                    rows={3}
                    value={formData.progress || ''}
                    onChange={(e) => setFormData((prev) => ({ ...prev, progress: e.target.value }))}
                    // className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  </div>
                </div>

                {/* Exercices à domicile */}
                <div className="space-y-4">
                  <div className="flex flex-col">
                  <label htmlFor="homework" className="block text-sm font-medium text-gray-700 mb-1">
                    <span className="inline-flex items-center gap-1">
                      <Home className="h-4 w-4" /> Exercices à domicile
                    </span>
                  </label>
                  <Textarea
                    id="homework"
                    rows={2}
                    value={formData.homework || ''}
                    onChange={(e) => setFormData((prev) => ({ ...prev, homework: e.target.value }))}
                    // className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  </div>
                </div>

                {/* Prochaine séance */}
                <div className="space-y-4">
                  <div className="flex flex-col">
                  <label htmlFor="nextSession" className="block text-sm font-medium text-gray-700 mb-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-4 w-4" /> Prochaine séance
                    </span>
                  </label>
                  <Textarea
                    id="nextSession"
                    rows={2}
                    value={formData.nextSession || ''}
                    onChange={(e) => setFormData((prev) => ({ ...prev, nextSession: e.target.value }))}
                    // className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  </div>
                </div>

                {/* Notes supplémentaires */}
                <div className="space-y-4">
                  <div className="flex flex-col">
                  <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-4 w-4" /> Notes supplémentaires
                    </span>
                  </label>
                  <Textarea
                    id="notes"
                    rows={2}
                    value={formData.notes || ''}
                    onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                    // className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  </div>
                </div>
              </div>    
            </section> 
            {/* Boutons formulaire */}
            <div className="flex justify-end space-x-3 pt-6 border-t">
              <Button variant="outline" onClick={() => navigate(-1)}>
                Annuler
              </Button>
              <Button type="submit" variant="primary">
                Enregistrer
              </Button>
            </div>
          </div>
        </Card>
      </form>
    
    </div>
  );
};

export default AddSessionReport;
