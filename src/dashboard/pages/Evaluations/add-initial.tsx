import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import { Card } from "../../components/ui-ortho/Card";
import { Button } from "../../components/ui-ortho/Button";
import { Input } from '../../components/ui-ortho/Input';
import { Textarea } from '../../components/ui-ortho/textarea';
import { AlertCircle,ArrowLeft, Plus, Trash2 } from "lucide-react";
import { getCSRFToken } from "../../utils/csrf";
import apiClient from "../../services/api";

// Types
type PatientOption = {
  id: number;
  nom: string;
  prenom: string;
  telephone?: string;
};

type SeanceData = {
  date: string;
  tests_utilises: string;
  test_fichiers?: File | null;
  resultats: string;
  comportement: string;
};

type EvaluationInitialeData = {
  patient: number | null;
  comportement_bilan: string;
  resultats_analyse: string;
  diagnostic_orthophonique: string;
  conclusion: string;
  protocole_therapeutique: string;
  nombre_seances_recommandees: string;
  seances: SeanceData[];
  contenu: string;
  statut: string;
};

export const AddInitialEvaluation: React.FC = () => {
  const navigate = useNavigate();
  // State patients
  const [patientsOptions, setPatientsOptions] = useState<PatientOption[]>([]);
  const [loadingPatients, setLoadingPatients] = useState<boolean>(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientOption | null>(null);

  // Form state
  const [evaluationData, setEvaluationData] = useState<EvaluationInitialeData>({
    patient: null,
    comportement_bilan: "",
    resultats_analyse: "",
    diagnostic_orthophonique: "",
    conclusion: "",
    protocole_therapeutique: "",
    nombre_seances_recommandees: "",
    contenu: "",
    statut: "En attente",
    seances: [
      { date: "", tests_utilises: "", test_fichiers: null, resultats: "", comportement: "" },
    ],
  });
  // Errors state
  const options = [
    { value: "En attente", label: "En attente" },
    { value: "Finalisé", label: "Finalisé" }
  ];

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setLoadingPatients(true);
    apiClient("/api/patients/")
      // .then((res) => res.json())
      .then((res) => setPatientsOptions(res.data))
      .catch(() => alert("Erreur lors du chargement des patients"))
      .finally(() => setLoadingPatients(false));
  }, []);

  useEffect(() => {
    setEvaluationData((prev) => ({
      ...prev,
      patient: selectedPatient ? selectedPatient.id : null,
    }));
  }, [selectedPatient]);

  // Gestion changement champs formulaire
  const handleInputChange = (fieldOrEvent: React.ChangeEvent<any> | string, value?: any) => {
    if (typeof fieldOrEvent === "string") {
      // Appel manuel avec champ et valeur
      setEvaluationData((prev) => ({
        ...prev,
        [fieldOrEvent]: value,
      }));
      if (errors[fieldOrEvent]) setErrors((prev) => ({ ...prev, [fieldOrEvent]: "" }));
    } else {
      // Appel automatique par événement
      const { name, value: val } = fieldOrEvent.target;
      setEvaluationData((prev) => ({
        ...prev,
        [name]: val,
      }));
      if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSeanceChange = (
    index: number,
    field: keyof SeanceData,
    value: string | File | null
  ) => {
    const newSeances = [...evaluationData.seances];
    if (field === "test_fichiers") {
      newSeances[index][field] = (value instanceof File || value === null) ? value : null;
    } else {
      if (typeof value === "string") newSeances[index][field] = value;
    }
    setEvaluationData((prev) => ({ ...prev, seances: newSeances }));
  };

  const addSeance = () => {
    setEvaluationData((prev) => ({
      ...prev,
      seances: [...prev.seances, { date: "", tests_utilises: "", test_fichiers: null, resultats: "", comportement: "" }],
    }));
  };

  const removeSeance = (index: number) => {
    const newSeances = evaluationData.seances.filter((_, i) => i !== index);
    setEvaluationData((prev) => ({ ...prev, seances: newSeances }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!evaluationData.patient) newErrors.patient = "Veuillez sélectionner un patient";
    if (!evaluationData.comportement_bilan) newErrors.comportement_bilan = "Ce champ est requis";
    if (!evaluationData.resultats_analyse) newErrors.resultats_analyse = "Ce champ est requis";
    if (!evaluationData.diagnostic_orthophonique) newErrors.diagnostic_orthophonique = "Ce champ est requis";
    if (!evaluationData.conclusion) newErrors.conclusion = "Ce champ est requis";
    if (!evaluationData.protocole_therapeutique) newErrors.protocole_therapeutique = "Ce champ est requis";
    if (!evaluationData.nombre_seances_recommandees) newErrors.nombre_seances_recommandees = "Ce champ est requis";

    evaluationData.seances.forEach((seance, idx) => {
      if (!seance.date) newErrors[`seance_date_${idx}`] = "Date requise";
      if (!seance.tests_utilises) newErrors[`seance_tests_utilises_${idx}`] = "Test requis";
      if (!seance.resultats) newErrors[`seance_resultats_${idx}`] = "Résultat requis";
      if (!seance.comportement) newErrors[`seance_comportement_${idx}`] = "Comportement requis";
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    // FormData (pour fichiers)
    const formData = new FormData();
    formData.append("patient", evaluationData.patient!.toString());
    formData.append("comportement_bilan", evaluationData.comportement_bilan);
    formData.append("resultats_analyse", evaluationData.resultats_analyse);
    formData.append("diagnostic_orthophonique", evaluationData.diagnostic_orthophonique);
    formData.append("conclusion", evaluationData.conclusion);
    formData.append("protocole_therapeutique", evaluationData.protocole_therapeutique);
    formData.append("nombre_seances_recommandees", evaluationData.nombre_seances_recommandees);
    formData.append("contenu", evaluationData.contenu);
    formData.append("statut", evaluationData.statut);

    // Séances (hors fichier) en JSON, fichiers via clé séparée
    const seancesWithoutFiles = evaluationData.seances.map((s) => ({
      date: s.date,
      tests_utilises: s.tests_utilises,
      resultats: s.resultats,
      comportement: s.comportement,
    }));
    formData.append("seances", JSON.stringify(seancesWithoutFiles));
    evaluationData.seances.forEach((seance, idx) => {
      if (seance.test_fichiers) formData.append(`test_fichiers_${idx}`, seance.test_fichiers);
    });

    try {
      const response = await fetch("/api/evaluations/evaluations-initiales/", {
        method: "POST",
        headers: { "X-CSRFToken": getCSRFToken()! },
        body: formData,
        credentials: "include",
      });
      if (response.ok) {
        alert("Évaluation initiale ajoutée avec succès");
        navigate("/dashboard/evaluation/");
      } else {
        const data = await response.json();
        alert("Erreur lors de la sauvegarde : " + JSON.stringify(data));
      }
    } catch (error) {
      alert("Erreur réseau : " + error);
    }
  };

  return (
    <div className="space-y-6 mt-16">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          icon={<ArrowLeft size={18} />}
          onClick={() => navigate('/dashboard/evaluation/')}
        >
          Retour
        </Button>
        <h2 className="text-2xl font-bold text-gray-900">Nouvelle évaluation initiale</h2>
      </div>
      <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-6">
        <Card>
          <div className="border p-6 rounded bg-gray-50 space-y-6">
            {/* Sélection Patient */}
            <section className="border p-6 rounded bg-gray-50 space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">
                      1. Détails de l’évaluation
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 sm:grid-cols-1 gap-6">
                {/* Patient */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="patient-select">
                      Patient 
                    </label>
                    <Select
                      id="patient-select"
                      isClearable
                      isLoading={loadingPatients}
                      options={patientsOptions}
                      getOptionLabel={p => `${p.nom.toUpperCase()} ${p.prenom} ${p.telephone ? `(${p.telephone})` : ''}`}
                      getOptionValue={p => p.id.toString()}
                      value={selectedPatient}
                      onChange={val => setSelectedPatient(val as PatientOption)}
                      placeholder="Recherchez un patient..."
                      classNamePrefix="react-select"
                    />
                    {errors.patient && (
                      <div className="flex items-center text-red-600 mt-1 text-sm gap-2">
                        <AlertCircle size={16} /> {errors.patient}
                      </div>
                    )}
                  </div>

                  
                </div>

                {/* Statut */}
                <div className="space-y-4">
                  {/* Statut */}
                  <div>
                    <label htmlFor="statut" className="block text-sm font-medium text-gray-700 mb-1">
                      Statut
                    </label>
                    <Select
                      options={options}
                      value={options.find(opt => opt.value === evaluationData.statut) || null}
                      onChange={(selectedOption) => {
                        handleInputChange("statut", selectedOption ? selectedOption.value : "");
                      }}
                      placeholder="Sélectionnez un statut"
                    />
                    {errors.statut && (
                      <p className="text-red-600 text-sm mt-1">{errors.statut}</p>
                    )}
                  </div>
                  

                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-1 sm:grid-cols-1 gap-6">
                {/* Contenu */}
                <div className="space-y-4">
                  <div className="flex flex-col">
                    <label htmlFor="contenu" className="block text-sm font-medium text-gray-700 mb-1">
                      Contenu
                    </label>
                    <textarea
                      id="contenu"
                      name="contenu"
                      rows={3}
                      value={evaluationData.contenu}
                      onChange={handleInputChange}
                      className="rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    {errors.contenu && (
                      <p className="text-red-600 text-sm mt-1">{errors.contenu}</p>
                    )}
                  </div>

                </div>
                

              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 sm:grid-cols-1 gap-6">
                {/* Nbr de séances recommandées */}
                <div className="space-y-4">
                  {[

                  { label: "Nombre de séances recommandées", name: "nombre_seances_recommandees", type: "text" },
                ].map(({ label, name, type }) => (
                  <div key={name} className="flex flex-col">
                    <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
                      {label}
                    </label>
                    {type === "text" ? (
                      <Input
                        id={name}
                        name={name}
                        type="text"
                        value={(evaluationData as any)[name]}
                        onChange={handleInputChange}
                        className="rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    ) : (
                      <Textarea
                        id={name}
                        name={name}
                        rows={3}
                        value={(evaluationData as any)[name]}
                        onChange={handleInputChange}
                        className="rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    )}
                    {errors[name] && (
                      <p className="text-red-600 text-sm mt-1">{errors[name]}</p>
                    )}
                  </div>
                ))}
                </div>
              </div>

              
              
              <div className="grid grid-cols-1 md:grid-cols-2 sm:grid-cols-1 gap-6">
                {/* Comportement lors du bilan */}
                <div className="space-y-4">
                  {[
                  { label: "Comportement lors du bilan", name: "comportement_bilan" },
                ].map(({ label, name }) => (
                  <div key={name} className="flex flex-col">
                    <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
                      {label}
                    </label>
                    {(
                      <textarea
                        id={name}
                        name={name}
                        rows={3}
                        value={(evaluationData as any)[name]}
                        onChange={handleInputChange}
                        className="rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    )}
                    {errors[name] && (
                      <p className="text-red-600 text-sm mt-1">{errors[name]}</p>
                    )}
                  </div>
                ))}

                </div>
                {/* Protocole thérapeutique */}
                <div className="space-y-4">
                  {[
                  { label: "Protocole thérapeutique", name: "protocole_therapeutique" },
                  
                ].map(({ label, name }) => (
                  <div key={name} className="flex flex-col">
                    <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
                      {label}
                    </label>
                    {(
                      <textarea
                        id={name}
                        name={name}
                        rows={3}
                        value={(evaluationData as any)[name]}
                        onChange={handleInputChange}
                        className="rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    )}
                    {errors[name] && (
                      <p className="text-red-600 text-sm mt-1">{errors[name]}</p>
                    )}
                  </div>
                ))}
                  
                </div>

              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 sm:grid-cols-1 gap-6">
                {/* Diagnostic orthophonique */}
                <div className="space-y-4">
                  {[
                    { label: "Diagnostic orthophonique", name: "diagnostic_orthophonique" },
                  ].map(({ label, name }) => (
                    <div key={name} className="flex flex-col">
                      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
                        {label}
                      </label>
                      {(
                        <textarea
                          id={name}
                          name={name}
                          rows={3}
                          value={(evaluationData as any)[name]}
                          onChange={handleInputChange}
                          className="rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      )}
                      {errors[name] && (
                        <p className="text-red-600 text-sm mt-1">{errors[name]}</p>
                      )}
                    </div>
                  ))}
                </div>
                {/* Résultats de l'analyse */}
                <div className="space-y-4">
                  {[
                  { label: "Résultats de l'analyse", name: "resultats_analyse" },
                    ].map(({ label, name }) => (
                      <div key={name} className="flex flex-col">
                        <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
                          {label}
                        </label>
                        {(
                          <textarea
                            id={name}
                            name={name}
                            rows={3}
                            value={(evaluationData as any)[name]}
                            onChange={handleInputChange}
                            className="rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        )}
                        {errors[name] && (
                          <p className="text-red-600 text-sm mt-1">{errors[name]}</p>
                        )}
                      </div>
                  ))}

                </div>
              </div>


              <div className="grid grid-cols-1 md:grid-cols-1 sm:grid-cols-1 gap-6">
                {/* Conclusion */}
                <div className="space-y-4">
                  {[
                  { label: "Conclusion", name: "conclusion" },
                  
                ].map(({ label, name }) => (
                  <div key={name} className="flex flex-col">
                    <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
                      {label}
                    </label>
                    {(
                      <Textarea
                        id={name}
                        name={name}
                        rows={3}
                        value={(evaluationData as any)[name]}
                        onChange={handleInputChange}
                        
                      />
                    )}
                    {errors[name] && (
                      <p className="text-red-600 text-sm mt-1">{errors[name]}</p>
                    )}
                  </div>
                ))}
                </div>
              </div>
            </section>

            
            {/* Sélection Bilan */}
            <section className="border p-6 rounded bg-gray-50 space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">
                2. Compte-rendu des séances
              </h3>

              {evaluationData.seances.map((seance, idx) => (
                <div
                  key={idx}
                  className="p-4 border rounded-md bg-white space-y-6 shadow-sm"
                >
                  <div className="flex items-center justify-between border-b pb-2">
                    <span className="font-semibold text-blue-700">
                      Séance {idx + 1}
                    </span>
                    {evaluationData.seances.length > 1 && (
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        icon={<Trash2 size={16} />}
                        onClick={() => removeSeance(idx)}
                      >
                        Supprimer
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Date */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                      <Input
                        type="date"
                        value={seance.date}
                        onChange={e => handleSeanceChange(idx, "date", e.target.value)}
                      />
                      {errors[`seance_date_${idx}`] && (
                        <p className="text-red-600 text-sm">{errors[`seance_date_${idx}`]}</p>
                      )}
                    </div>

                    {/* Fichier test */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Fichier test (optionnel)</label>
                      <Input
                        type="file"
                        accept=".pdf,.doc,.docx,image/*"
                        onChange={e => {
                          const file = e.target.files?.[0] || null;
                          handleSeanceChange(idx, "test_fichiers", file);
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Tests utilisés */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tests utilisés</label>
                      <Textarea
                        value={seance.tests_utilises}
                        onChange={e => handleSeanceChange(idx, "tests_utilises", e.target.value)}
                        rows={3}
                      />
                      {errors[`seance_tests_utilises_${idx}`] && (
                        <p className="text-red-600 text-sm">{errors[`seance_tests_utilises_${idx}`]}</p>
                      )}
                    </div>


                  {/* Comportement */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Comportement</label>
                    <Textarea
                      value={seance.comportement}
                      onChange={e => handleSeanceChange(idx, "comportement", e.target.value)}
                      rows={3}
                    />
                    {errors[`seance_comportement_${idx}`] && (
                      <p className="text-red-600 text-sm">{errors[`seance_comportement_${idx}`]}</p>
                    )}
                  </div>

                  {/* Résultats */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Résultats</label>
                      <Textarea
                        value={seance.resultats}
                        onChange={e => handleSeanceChange(idx, "resultats", e.target.value)}
                        rows={3}
                      />
                      {errors[`seance_resultats_${idx}`] && (
                        <p className="text-red-600 text-sm">{errors[`seance_resultats_${idx}`]}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              <Button 
                type="button" 
                variant="outline" 
                onClick={addSeance}
              >
                <Plus size={16} className="mr-2" />
                Ajouter une séance
              </Button>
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


// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import Select from 'react-select';
// import { getCSRFToken } from '../../utils/csrf';

// // Types
// type PatientOption = {
//   id: number;
//   nom: string;
//   prenom: string;
//   telephone?: string;
// };

// type SeanceData = {
//   date: string;
//   tests_utilises: string;
//   test_fichiers?: File | null;
//   resultats: string;
//   comportement: string;
// };

// type EvaluationInitialeData = {
//     patient: number | null;
//     comportement_bilan: string;
//     resultats_analyse: string;
//     diagnostic_orthophonique: string;
//     conclusion: string;
//     protocole_therapeutique: string;
//     nombre_seances_recommandees: string;
//     seances: SeanceData[];
//     contenu: string;
//     statut: string;
// };

// export const AddInitialEvaluation: React.FC = () => {
//     const navigate = useNavigate();

//   // State patients
//     const [patientsOptions, setPatientsOptions] = useState<PatientOption[]>([]);
//     const [loadingPatients, setLoadingPatients] = useState<boolean>(false);
//     const [selectedPatient, setSelectedPatient] = useState<PatientOption | null>(null);

//   // Form state
//   const [evaluationData, setEvaluationData] = useState<EvaluationInitialeData>({
//     patient: null,
//     comportement_bilan: '',
//     resultats_analyse: '',
//     diagnostic_orthophonique: '',
//     conclusion: '',
//     protocole_therapeutique: '',
//     nombre_seances_recommandees: '',
//     contenu: '',
//     statut: 'En attente',
//     seances: [
//         { date: '', tests_utilises: '', test_fichiers: null, resultats: '', comportement: '' },
//     ],
//   });

//   // Errors state
//   const [errors, setErrors] = useState<Record<string, string>>({});

//   // Charger les patients au montage
//   useEffect(() => {
//     setLoadingPatients(true);
//     fetch('/api/patients/')
//       .then((res) => res.json())
//       .then((data) => {
//         setPatientsOptions(data);
//       })
//       .catch(() => {
//         alert("Erreur lors du chargement des patients");
//       })
//       .finally(() => setLoadingPatients(false));
//   }, []);

//   // Mise à jour sélection patient
//   useEffect(() => {
//     setEvaluationData((prev) => ({
//       ...prev,
//       patient: selectedPatient ? selectedPatient.id : null,
//     }));
//   }, [selectedPatient]);

//   // Gestion changement champs evaluation
//   const handleInputChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
//   ) => {
//     const { name, value } = e.target;
//     setEvaluationData(prev => ({
//       ...prev,
//       [name]: value,
//     }));
//   };
  

//   // Gestion changement champs séance spécifique
//   const handleSeanceChange = (
//     index: number,
//     field: keyof SeanceData,
//     value: string | File | null
//   ) => {
//     const newSeances = [...evaluationData.seances];
  
//     if (field === 'test_fichiers') {
//       // N'accepte que File ou null
//       if (value instanceof File || value === null) {
//         newSeances[index][field] = value;
//       } else {
//         // Optionnel : gestion d’erreur ou avertissement
//         console.warn('test_fichiers attend un fichier ou null');
//       }
//     } else {
//       // Pour les champs texte
//       if (typeof value === 'string') {
//         newSeances[index][field] = value;
//       } else {
//         // Optionnel : gestion d’erreur
//         console.warn(`${field} attend une chaîne de caractères`);
//       }
//     }
  
//     setEvaluationData(prev => ({ ...prev, seances: newSeances }));
//   };
  

//   // Ajouter une séance vide
//   const addSeance = () => {
//     setEvaluationData((prev) => ({
//       ...prev,
//       seances: [...prev.seances, { date: '', tests_utilises: '', test_fichiers: null, resultats: '', comportement: '' }],
//     }));
//   };

//   // Supprimer une séance
//   const removeSeance = (index: number) => {
//     const newSeances = evaluationData.seances.filter((_, i) => i !== index);
//     setEvaluationData((prev) => ({ ...prev, seances: newSeances }));
//   };

//   // Validation simple
//   const validate = () => {
//     const newErrors: Record<string, string> = {};
//     if (!evaluationData.patient) newErrors.patient = 'Veuillez sélectionner un patient';
//     if (!evaluationData.comportement_bilan) newErrors.comportement_bilan = 'Ce champ est requis';
//     if (!evaluationData.resultats_analyse) newErrors.resultats_analyse = 'Ce champ est requis';
//     if (!evaluationData.diagnostic_orthophonique) newErrors.diagnostic_orthophonique = 'Ce champ est requis';
//     if (!evaluationData.conclusion) newErrors.conclusion = 'Ce champ est requis';
//     if (!evaluationData.protocole_therapeutique) newErrors.protocole_therapeutique = 'Ce champ est requis';
//     if (!evaluationData.nombre_seances_recommandees) newErrors.nombre_seances_recommandees = 'Ce champ est requis';

//     evaluationData.seances.forEach((seance, idx) => {
//       if (!seance.date) {
//         newErrors[`seance_date_${idx}`] = 'Date requise';
//       }
//       if (!seance.tests_utilises) {
//         newErrors[`seance_tests_utilises_${idx}`] = 'Test requis';
//       }
//       if (!seance.resultats) {
//         newErrors[`seance_resultats_${idx}`] = 'Résultat requis';
//       }
//       if (!seance.comportement) {
//         newErrors[`seance_comportement_${idx}`] = 'Comportement requis';
//       }
//     });

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   // Soumission formulaire
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!validate()) return;

//     // Construire formData car on a potentiellement des fichiers
//     const formData = new FormData();
//     formData.append('patient', evaluationData.patient!.toString());
//     formData.append('comportement_bilan', evaluationData.comportement_bilan);
//     formData.append('resultats_analyse', evaluationData.resultats_analyse);
//     formData.append('diagnostic_orthophonique', evaluationData.diagnostic_orthophonique);
//     formData.append('conclusion', evaluationData.conclusion);
//     formData.append('protocole_therapeutique', evaluationData.protocole_therapeutique);
//     formData.append('nombre_seances_recommandees', evaluationData.nombre_seances_recommandees);
//     formData.append('contenu', evaluationData.contenu);
//     formData.append('statut', evaluationData.statut);

//     // Ajout des séances (en JSON, sauf fichiers traités séparément)
//     // Faire serializer les séances en JSON, et uploader les fichiers avec un index correspondant,
//     // par exemple:
//     // seances: JSON string avec tous champs sauf fichiers, et fichiers via "test_fichiers_0", "test_fichiers_1", ...
//     const seancesWithoutFiles = evaluationData.seances.map((s, idx) => ({
//         date: s.date,
//         tests_utilises: s.tests_utilises,
//         resultats: s.resultats,
//         comportement: s.comportement,
//     }));
    
//     formData.append('seances', JSON.stringify(seancesWithoutFiles));

//     evaluationData.seances.forEach((seance, idx) => {
//         if (seance.test_fichiers) {
//         formData.append(`test_fichiers_${idx}`, seance.test_fichiers);
//         }
//     });

//     try {
//       const response = await fetch('/api/evaluations/evaluations-initiales/', {
//         method: 'POST',
//         headers: {
//           'X-CSRFToken': getCSRFToken()!,
//         },
//         body: formData,
//         credentials: 'include',
//       });

//       if (response.ok) {
//         alert('Évaluation initiale ajoutée avec succès');
//         navigate('/dashboard/evaluation/'); 
//       } else {
//         const data = await response.json();
//         alert('Erreur lors de la sauvegarde : ' + JSON.stringify(data));
//       }
//     } catch (error) {
//       alert('Erreur réseau : ' + error);
//     }
//   };

//   return (
//     <div className="max-w-4xl mx-auto p-6 bg-white rounded shadow space-y-6">
//       <h1 className="text-3xl font-bold mb-6">Ajouter une évaluation initiale</h1>

//       {/* Sélection Patient */}
//       <div>
//         <label className="block font-semibold mb-1" htmlFor="patient-select">Patient</label>
//         <Select
//           id="patient-select"
//           isClearable
//           isLoading={loadingPatients}
//           options={patientsOptions}
//           getOptionLabel={(p) => `${p.nom.toUpperCase()} ${p.prenom} ${p.telephone ? `(${p.telephone})` : ''}`}
//           getOptionValue={(p) => p.id.toString()}
//           value={selectedPatient}
//           onChange={(val) => setSelectedPatient(val as PatientOption)}
//           placeholder="Recherchez un patient..."
//           classNamePrefix="react-select"
//         />
//         {errors.patient && <p className="text-red-600 mt-1">{errors.patient}</p>}
//       </div>

//       <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-6">
//         {/* Champs EvaluationInitiale */}
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//             {/* Contenu */}
//                 <div className="flex flex-col">
//                     <label htmlFor="contenu" className="font-semibold mb-1">Contenu</label>
//                     <textarea
//                     id="contenu"
//                     name="contenu"
//                     rows={4}
//                     value={evaluationData.contenu}
//                     onChange={handleInputChange}
//                     className="rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
//                     />
//                     {errors.contenu && <p className="text-red-600 text-sm mt-1">{errors.contenu}</p>}
//                 </div>

//                 {/* Statut */}
//                 <div className="flex flex-col">
//                     <label htmlFor="statut" className="font-semibold mb-1">Statut</label>
//                     <select
//                     id="statut"
//                     name="statut"
//                     value={evaluationData.statut}
//                     onChange={handleInputChange}
//                     className="rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
//                     >
//                     <option value="En attente">En attente</option>
//                     <option value="finalise">Finalisé</option>
//                     </select>
//                     {errors.statut && <p className="text-red-600 text-sm mt-1">{errors.statut}</p>}
//                 </div>
//             {[
//             //{ label: "Contenu", name: "contenu" },
//             //{ label: "Statut", name: "statut" },
//             { label: "Comportement bilan", name: "comportement_bilan" },
//             { label: "Résultats analyse", name: "resultats_analyse" },
//             { label: "Diagnostic orthophonique", name: "diagnostic_orthophonique" },
//             { label: "Conclusion", name: "conclusion" },
//             { label: "Protocole thérapeutique", name: "protocole_therapeutique" },
//             { label: "Nombre séances recommandées", name: "nombre_seances_recommandees", type: 'text' },
//           ].map(({ label, name, type }) => (
//             <div key={name} className="flex flex-col">
//               <label htmlFor={name} className="font-semibold mb-1">{label}</label>
//               <textarea
//                 id={name}
//                 name={name}
//                 rows={name === "nombre_seances_recommandees" ? 1 : 3}
//                 value={(evaluationData as any)[name]}
//                 onChange={handleInputChange}
//                 className="rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
//               />
//               {errors[name] && <p className="text-red-600 text-sm mt-1">{errors[name]}</p>}
//             </div>
//           ))}
//         </div>

//         {/* Tableau séances bilan */}
//         <fieldset className="space-y-4 border p-4 rounded border-gray-300">
//           <legend className="font-semibold text-lg mb-2">Séances bilan</legend>

//           {evaluationData.seances.map((seance, idx) => (
//             <div key={idx} className="border-b pb-4 mb-4 last:border-b-0 last:mb-0">
//               <div className="flex justify-between items-center mb-2">
//                 <h4 className="font-semibold">{`Séance #${idx + 1}`}</h4>
//                 {evaluationData.seances.length > 1 && (
//                   <button
//                     type="button"
//                     onClick={() => removeSeance(idx)}
//                     className="text-red-600 hover:text-red-800 font-semibold"
//                   >
//                     Supprimer
//                   </button>
//                 )}
//               </div>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div className="flex flex-col">
//                   <label>Date</label>
//                   <input
//                     type="date"
//                     value={seance.date}
//                     onChange={(e) => handleSeanceChange(idx, 'date', e.target.value)}
//                     className="border rounded p-2"
//                   />
//                   {errors[`seance_date_${idx}`] && <p className="text-red-600 text-sm mt-1">{errors[`seance_date_${idx}`]}</p>}
//                 </div>

//                 <div className="flex flex-col">
//                   <label>Tests utilisés</label>
//                   <textarea
//                     value={seance.tests_utilises}
//                     onChange={(e) => handleSeanceChange(idx, 'tests_utilises', e.target.value)}
//                     rows={2}
//                     className="border rounded p-2"
//                   />
//                   {errors[`seance_tests_utilises_${idx}`] && <p className="text-red-600 text-sm mt-1">{errors[`seance_tests_utilises_${idx}`]}</p>}
//                 </div>

//                 <div className="flex flex-col">
//                   <label>Fichier test (optionnel)</label>
//                   <input
//                     type="file"
//                     accept=".pdf,.doc,.docx,image/*"
//                     onChange={(e) => {
//                       const file = e.target.files?.[0] || null;
//                       handleSeanceChange(idx, 'test_fichiers', file);
//                     }}
//                     className="border rounded p-1"
//                   />
//                 </div>

//                 <div className="flex flex-col">
//                   <label>Résultats</label>
//                   <textarea
//                     value={seance.resultats}
//                     onChange={(e) => handleSeanceChange(idx, 'resultats', e.target.value)}
//                     rows={2}
//                     className="border rounded p-2"
//                   />
//                   {errors[`seance_resultats_${idx}`] && <p className="text-red-600 text-sm mt-1">{errors[`seance_resultats_${idx}`]}</p>}
//                 </div>

//                 <div className="flex flex-col">
//                   <label>Comportement</label>
//                   <textarea
//                     value={seance.comportement}
//                     onChange={(e) => handleSeanceChange(idx, 'comportement', e.target.value)}
//                     rows={2}
//                     className="border rounded p-2"
//                   />
//                   {errors[`seance_comportement_${idx}`] && <p className="text-red-600 text-sm mt-1">{errors[`seance_comportement_${idx}`]}</p>}
//                 </div>
//               </div>
//             </div>
//           ))}

//           <button
//             type="button"
//             onClick={addSeance}
//             className="mt-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded"
//           >
//             Ajouter une séance
//           </button>
//         </fieldset>

//         {/* Buttons */}
//         <div className="flex justify-end space-x-4">
//           <button
//             type="button"
//             className="px-4 py-2 border rounded hover:bg-gray-100"
//             onClick={() => navigate(-1)}
//           >
//             Annuler
//           </button>
//           <button
//             type="submit"
//             className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
//           >
//             Enregistrer l'évaluation initiale
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// };
