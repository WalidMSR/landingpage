import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Plus,
  ArrowLeft,
  AlertCircle,
  FileText,
  Table,
  Trash2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card } from "../../components/ui-ortho/Card";
import { Button } from "../../components/ui-ortho/Button";
import Select from "react-select";
import { Input } from '../../components/ui-ortho/Input';
import { Textarea } from '../../components/ui-ortho/textarea';




interface EvaluationLine {
  id: string;
  label: string;
  value: string;
}
interface PatientOption {
  id: string | number;
  nom: string;
  prenom: string;
  telephone?: string;
}
interface BilanInitialOption {
  id: string | number;
  titre: string;
  
}
interface EvaluationData {
  patient: string | number;
  statut: "En attente" | "Finalisé";
  type: "lettre" | "tableau";
  contenu: string;
  contenu_lettre: string;
}

function getCookie(name: string) {
  let cookieValue = null;
  if (document.cookie && document.cookie !== "") {
    const cookies = document.cookie.split(";");
    for (const cookie of cookies) {
      const trimmed = cookie.trim();
      if (trimmed.startsWith(name + "=")) {
        cookieValue = decodeURIComponent(trimmed.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

const formatDateSafe = (date?: string | null) => {
  if (!date) return "Date inconnue";
  const dt = new Date(date);
  return isNaN(dt.getTime()) ? "Date invalide" : dt.toLocaleDateString("fr-FR");
};

const EvaluationReportAdd: React.FC = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<EvaluationData>({
    patient: "",
    statut: "En attente",
    type: "lettre",
    contenu: "",
    contenu_lettre: "",
  });
  const [tableLines, setTableLines] = useState<EvaluationLine[]>([
    { id: "1", label: "", value: "" },
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [patientsOptions, setPatientsOptions] = useState<PatientOption[]>([]);
  const [loadingPatients, setLoadingPatients] = useState<boolean>(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientOption | null>(null);

 useEffect(() => {
    setLoadingPatients(true);
    fetch("/api/patients/")
      .then(res => res.json())
      .then(data => setPatientsOptions(data))
      .catch(() => alert("Erreur lors du chargement des patients"))
      .finally(() => setLoadingPatients(false));
  }, []);

  useEffect(() => {
    setFormData(prev => ({
        ...prev,
        patient: selectedPatient ? selectedPatient.id : ""
      }));
    }, [selectedPatient]);
    
  useEffect(() => {
    axios
      .get("/api/patients/")
      .then((res) => setPatientsOptions(res.data.results || res.data || []))
      .catch(() => setPatientsOptions([]));

    
      
  }, []);

  const handleInputChange = (field: keyof EvaluationData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const addTableLine = () => {
    setTableLines((prev) => [
      ...prev,
      { id: Date.now().toString(), label: "", value: "" },
    ]);
  };

  const removeTableLine = (id: string) => {
    if (tableLines.length > 1) {
      setTableLines((prev) => prev.filter((line) => line.id !== id));
    }
  };

  const updateTableLine = (
    id: string,
    field: "label" | "value",
    value: string
  ) => {
    setTableLines((prev) =>
      prev.map((line) => (line.id === id ? { ...line, [field]: value } : line))
    );
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.patient) newErrors.patient = "Le patient est requis";
    if (!formData.contenu.trim()) newErrors.contenu = "Le contenu est requis";
    if (formData.type === "lettre" && !formData.contenu_lettre.trim()) {
      newErrors.contenu_lettre = "Le contenu de la lettre est requis";
    }
    if (formData.type === "tableau") {
      const incompleteLine = tableLines.find(
        (line) => !line.label.trim() || !line.value.trim()
      );
      if (incompleteLine)
        newErrors.tableau = "Toutes les lignes du tableau doivent être complétées";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const options = [
    { value: "En attente", label: "En attente" },
    { value: "Finalisé", label: "Finalisé" }
  ];
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (!validateForm()) return;
  
    setLoading(true);
    const csrfToken = getCookie("csrftoken");
  
    try {
      // Conversion explicite des ID en nombre (ou null)
      const patientId = Number(formData.patient);
  
      // Construction du payload conforme à ton backend
      const payload = {
        patient_id: patientId,
        statut: formData.statut,
        type: formData.type,
        contenu: formData.contenu,
        contenu_lettre: formData.type === "lettre" ? formData.contenu_lettre : "",
        lignes:
          formData.type === "tableau"
            ? tableLines.map(({ label, value }) => ({ label, value }))
            : [],
      };
  
      // Envoi POST avec token CSRF et envoi des cookies
      await axios.post("/api/evaluations/evaluations-trimestrielles/", payload, {
        withCredentials: true,
        headers: {
          "X-CSRFToken": csrfToken || "",
        },
      });
  
      alert("Évaluation sauvegardée avec succès !");
  
      // Reset formulaire et données
      setFormData({
        patient: "",
        statut: "En attente",
        type: "lettre",
        contenu: "",
        contenu_lettre: "",
      });
      setTableLines([{ id: "1", label: "", value: "" }]);
      setErrors({});
  
      // Redirection vers la liste des évaluations
      navigate("/dashboard/evaluation/");
    } catch (err: any) {
      if (err?.response?.data) {
        console.error("API error data:", err.response.data);
        // Préparation des erreurs pour affichage dans le formulaire
        const apiErrors: Record<string, string> = {};
        for (const key in err.response.data) {
          apiErrors[key] = Array.isArray(err.response.data[key])
            ? err.response.data[key][0]
            : err.response.data[key];
        }
        setErrors(apiErrors);
      } else {
        // Erreur inconnue
        alert("Une erreur est survenue lors de la sauvegarde.");
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <div className="space-y-6 mt-16">
      {/* En-tête */}
      <div className="flex items-center gap-4">
        {/* Retour */}
        <Button
          variant="ghost"
          icon={<ArrowLeft size={18} />}
          onClick={() => navigate('/dashboard/evaluation/')}
        >
          Retour
        </Button>
        <h2 className="text-2xl font-bold text-gray-900">Nouvelle évaluation trimestrielle</h2>
      </div>

      {/* Formulaire */}
      <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-6">
        <Card>
          {/* Section 1 : Informations générales */}
          <div className="border p-6 rounded bg-gray-50 space-y-6">
            {/* label section */}
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              1. Informations générales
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
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="patient-select">
                      Statut
                    </label>
                    <Select
                      options={options}
                      value={options.find(opt => opt.value === formData.statut) || null}
                      onChange={(selectedOption) => {
                        handleInputChange("statut", selectedOption ? selectedOption.value : "");
                      }}
                      placeholder="Sélectionnez un statut"
                    />
                      {/* <option value="En attente">En attente</option>
                      <option value="Finalisé">Finalisé</option>
                    </select> */}

                     {errors.statut && (
                      <p className="text-red-600 text-sm mt-1">{errors.statut}</p>
                    )}
                  </div>
                </div>
                {/* Type d'évaluation */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="patient-select">
                      Type d'évaluation
                    </label>
                    {/* lettre | tableau */}
                    <div className="flex flex-row space-x-4">
                      {/* type : lettre */}
                      <label className="flex items-center">
                      <Input
                        type="radio"
                        name="type"
                        value="lettre"
                        checked={formData.type === "lettre"}
                        onChange={(e) => handleInputChange("type", e.target.value)}
                        disabled={loading}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      />
                      <span className="ml-2 text-sm text-gray-700 flex items-center gap-1">
                        <FileText size={16}  />
                        Lettre
                      </span>
                      </label>
                      {/* Type : tableau */}
                      <label className="flex items-center">
                        <Input
                          type="radio"
                          name="type"
                          value="tableau"
                          checked={formData.type === "tableau"}
                          onChange={(e) => handleInputChange("type", e.target.value)}
                          disabled={loading}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                        />
                        <span className="ml-2 text-sm text-gray-700 flex items-center gap-1">
                          <Table size={16}  />
                          Tableau
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

          </div>

          {/* Section 2 : Contenu de l'évaluation */}
          <div className="border p-6 rounded bg-gray-50 space-y-6">
            {/* label section */}
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              2. Contenu de l'évaluation
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-1 sm:grid-cols-1 gap-6">
              <div className="space-y-4">
                {/* Titre/Résumé */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="patient-select">
                    Titre/Résumé 
                  </label>
                  <Input
                    type="text"
                    value={formData.contenu}
                    onChange={(e) => handleInputChange("contenu", e.target.value)}
                    placeholder="Résumé de l'évaluation trimestrielle"
                    disabled={loading}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.contenu ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.contenu && (
                    <p className="mt-1 text-sm text-red-600">{errors.contenu}</p>
                  )}

                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-1 sm:grid-cols-1 gap-6">
              <div className="space-y-4">
                <div>

                  {formData.type === "lettre" ? (
                    <div>
                      {/* Contenu de la lettre */}
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Contenu de la lettre
                      </label>

                      {/* Type de contenu : lettre | tableau */}
                      <Textarea
                        value={formData.contenu_lettre}
                        onChange={(e) => handleInputChange("contenu_lettre", e.target.value)}
                        rows={12}
                        placeholder="Rédigez ici le contenu de la lettre d'évaluation..."
                        disabled={loading}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-vertical ${
                          errors.contenu_lettre ? "border-red-500" : "border-gray-300"
                        }`}
                      />
                      {errors.contenu_lettre && (
                        <p className="mt-1 text-sm text-red-600">{errors.contenu_lettre}</p>
                      )}
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center justify-between mb-4">
                       <label className="block text-sm font-medium text-gray-700 mb-1">
                          Tableau d'évaluation 
                        </label>
                        <Button
                          type="button"
                          onClick={addTableLine}
                          disabled={loading}
                          className="inline-flex items-center px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Ajouter une ligne
                        </Button>
                      </div>

                      <div className="border border-gray-200 rounded-lg overflow-hidden  space-y-4 ">

                        <div className="divide-y divide-gray-200">
                          {tableLines.map((line) => (
                            <div key={line.id} className="px-4 py-3">
                              <div className="flex justify-around items-center gap-4">
                                {/* Critère */}
                                <div className="flex flex-col flex-grow max-w-[40%]">
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Critère
                                  </label>
                                  <Input
                                    type="text"
                                    disabled={loading}
                                    value={line.label}
                                    onChange={(e) => updateTableLine(line.id, "label", e.target.value)}
                                    placeholder="Nom du critère"
                                    className="h-10" // <-- hauteur standard si besoin
                                  />
                                </div>
                                {/* Évaluation */}
                                <div className="flex flex-col flex-grow max-w-[40%]">
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Évaluation
                                  </label>
                                  <Input
                                    type="text"
                                    disabled={loading}
                                    value={line.value}
                                    onChange={(e) => updateTableLine(line.id, "value", e.target.value)}
                                    placeholder="Valeur ou description"
                                    className="h-10"
                                  />
                                </div>
                                {/* Bouton suppression */}
                                <button
                                  type="button"
                                  disabled={tableLines.length === 1 || loading}
                                  className={`h-10 mt-6 flex items-center justify-center aspect-square p-2 rounded-md transition-colors ${
                                    tableLines.length === 1 || loading
                                      ? "text-gray-300 cursor-not-allowed"
                                      : "text-red-600 hover:bg-red-50"
                                  }`}
                                  onClick={() => removeTableLine(line.id)}
                                  aria-label="Supprimer la ligne"
                                  style={{ minWidth: '2.5rem', minHeight: '2.5rem' }} // optionnel selon besoin
                                >
                                  <Trash2 size={20} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      {errors.tableau && (
                        <p className="mt-2 text-sm text-red-600">{errors.tableau}</p>
                      )}
                    </div>
                  )}
                  
                </div>
              </div>
            </div>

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

export default EvaluationReportAdd;


// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import { Plus, ArrowLeft, AlertCircle, FileText, Table, Trash2, BookTemplate as Template } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import { Card } from "../../components/ui-ortho/Card";
// import { Button } from "../../components/ui-ortho/Button";
// import Select from "react-select";
// import { Input } from '../../components/ui-ortho/Input';
// import { Textarea } from '../../components/ui-ortho/textarea';

// interface EvaluationLine {
//   id: string;
//   label: string;
//   value: string;
// }

// interface PatientOption {
//   id: string | number;
//   nom: string;
//   prenom: string;
//   telephone?: string;
// }

// interface EvaluationTemplate {
//   id: string | number;
//   nom: string;
//   description?: string;
//   type: "lettre" | "tableau";
//   contenu_lettre?: string;
//   lignes_tableau?: EvaluationLine[];
// }

// interface EvaluationData {
//   patient: string | number;
//   statut: "En attente" | "Finalisé";
//   type: "lettre" | "tableau";
//   contenu: string;
//   contenu_lettre: string;
// }

// function getCookie(name: string) {
//   let cookieValue = null;
//   if (document.cookie && document.cookie !== "") {
//     const cookies = document.cookie.split(";");
//     for (const cookie of cookies) {
//       const trimmed = cookie.trim();
//       if (trimmed.startsWith(name + "=")) {
//         cookieValue = decodeURIComponent(trimmed.substring(name.length + 1));
//         break;
//       }
//     }
//   }
//   return cookieValue;
// }

// const EvaluationReportAdd: React.FC = () => {
//   const navigate = useNavigate();

//   const [formData, setFormData] = useState<EvaluationData>({
//     patient: "",
//     statut: "En attente",
//     type: "lettre",
//     contenu: "",
//     contenu_lettre: "",
//   });
//   const [tableLines, setTableLines] = useState<EvaluationLine[]>([
//     { id: "1", label: "", value: "" },
//   ]);
//   const [errors, setErrors] = useState<Record<string, string>>({});
//   const [loading, setLoading] = useState(false);
//   const [patientsOptions, setPatientsOptions] = useState<PatientOption[]>([]);
//   const [loadingPatients, setLoadingPatients] = useState<boolean>(false);
//   const [selectedPatient, setSelectedPatient] = useState<PatientOption | null>(null);
  
//   // Nouveaux états pour les modèles
//   const [templates, setTemplates] = useState<EvaluationTemplate[]>([]);
//   const [selectedTemplate, setSelectedTemplate] = useState<EvaluationTemplate | null>(null);
//   const [loadingTemplates, setLoadingTemplates] = useState<boolean>(false);

//   useEffect(() => {
//     setLoadingPatients(true);
//     fetch("/api/patients/")
//       .then(res => res.json())
//       .then(data => setPatientsOptions(data))
//       .catch(() => alert("Erreur lors du chargement des patients"))
//       .finally(() => setLoadingPatients(false));
//   }, []);

//   useEffect(() => {
//     setFormData(prev => ({
//         ...prev,
//         patient: selectedPatient ? selectedPatient.id : ""
//       }));
//     }, [selectedPatient]);
    
//   useEffect(() => {
//     axios
//       .get("/api/patients/")
//       .then((res) => setPatientsOptions(res.data.results || res.data || []))
//       .catch(() => setPatientsOptions([]));
//   }, []);

//   // Charger les modèles
//   useEffect(() => {
//     loadTemplates();
//   }, []);

//   const loadTemplates = async () => {
//     setLoadingTemplates(true);
//     try {
//       const response = await axios.get("/api/evaluations/templates/");
//       setTemplates(response.data.results || response.data || []);
//     } catch (error) {
//       console.error("Erreur lors du chargement des modèles:", error);
//     } finally {
//       setLoadingTemplates(false);
//     }
//   };

//   // Filtrer les modèles selon le type sélectionné
//   const availableTemplates = templates.filter(template => template.type === formData.type);

//   const handleInputChange = (field: keyof EvaluationData, value: any) => {
//     setFormData((prev) => ({ ...prev, [field]: value }));
//     if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
//   };

//   // Appliquer un modèle
//   const applyTemplate = (template: EvaluationTemplate) => {
//     if (template.type === "lettre" && template.contenu_lettre) {
//       setFormData(prev => ({
//         ...prev,
//         contenu_lettre: template.contenu_lettre || "",
//         contenu: template.nom // Utiliser le nom du modèle comme titre
//       }));
//     } else if (template.type === "tableau" && template.lignes_tableau) {
//       setTableLines(template.lignes_tableau.map(line => ({
//         ...line,
//         id: Date.now().toString() + Math.random() // Générer de nouveaux IDs
//       })));
//       setFormData(prev => ({
//         ...prev,
//         contenu: template.nom // Utiliser le nom du modèle comme titre
//       }));
//     }
//     setSelectedTemplate(template);
//   };

//   // Réinitialiser la sélection de modèle quand on change de type
//   useEffect(() => {
//     setSelectedTemplate(null);
//   }, [formData.type]);

//   const addTableLine = () => {
//     setTableLines((prev) => [
//       ...prev,
//       { id: Date.now().toString(), label: "", value: "" },
//     ]);
//   };

//   const removeTableLine = (id: string) => {
//     if (tableLines.length > 1) {
//       setTableLines((prev) => prev.filter((line) => line.id !== id));
//     }
//   };

//   const updateTableLine = (
//     id: string,
//     field: "label" | "value",
//     value: string
//   ) => {
//     setTableLines((prev) =>
//       prev.map((line) => (line.id === id ? { ...line, [field]: value } : line))
//     );
//   };

//   const validateForm = () => {
//     const newErrors: Record<string, string> = {};
//     if (!formData.patient) newErrors.patient = "Le patient est requis";
//     if (!formData.contenu.trim()) newErrors.contenu = "Le contenu est requis";
//     if (formData.type === "lettre" && !formData.contenu_lettre.trim()) {
//       newErrors.contenu_lettre = "Le contenu de la lettre est requis";
//     }
//     if (formData.type === "tableau") {
//       const incompleteLine = tableLines.find(
//         (line) => !line.label.trim() || !line.value.trim()
//       );
//       if (incompleteLine)
//         newErrors.tableau = "Toutes les lignes du tableau doivent être complétées";
//     }
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const options = [
//     { value: "En attente", label: "En attente" },
//     { value: "Finalisé", label: "Finalisé" }
//   ];

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
  
//     if (!validateForm()) return;
  
//     setLoading(true);
//     const csrfToken = getCookie("csrftoken");
  
//     try {
//       const patientId = Number(formData.patient);
  
//       const payload = {
//         patient_id: patientId,
//         statut: formData.statut,
//         type: formData.type,
//         contenu: formData.contenu,
//         contenu_lettre: formData.type === "lettre" ? formData.contenu_lettre : "",
//         lignes:
//           formData.type === "tableau"
//             ? tableLines.map(({ label, value }) => ({ label, value }))
//             : [],
//       };
  
//       await axios.post("/api/evaluations/evaluations-trimestrielles/", payload, {
//         withCredentials: true,
//         headers: {
//           "X-CSRFToken": csrfToken || "",
//         },
//       });
  
//       alert("Évaluation sauvegardée avec succès !");
  
//       setFormData({
//         patient: "",
//         statut: "En attente",
//         type: "lettre",
//         contenu: "",
//         contenu_lettre: "",
//       });
//       setTableLines([{ id: "1", label: "", value: "" }]);
//       setSelectedTemplate(null);
//       setErrors({});
  
//       navigate("/dashboard/evaluation/");
//     } catch (err: any) {
//       if (err?.response?.data) {
//         console.error("API error data:", err.response.data);
//         const apiErrors: Record<string, string> = {};
//         for (const key in err.response.data) {
//           apiErrors[key] = Array.isArray(err.response.data[key])
//             ? err.response.data[key][0]
//             : err.response.data[key];
//         }
//         setErrors(apiErrors);
//       } else {
//         alert("Une erreur est survenue lors de la sauvegarde.");
//         console.error(err);
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="space-y-6 mt-16">
//       {/* En-tête */}
//       <div className="flex items-center justify-between">
//         <div className="flex items-center gap-4">
//           <Button
//             variant="ghost"
//             icon={<ArrowLeft size={18} />}
//             onClick={() => navigate('/dashboard/evaluation/')}
//           >
//             Retour
//           </Button>
//           <h2 className="text-2xl font-bold text-gray-900">Nouvelle évaluation trimestrielle</h2>
//         </div>
        
//         <Button
//           variant="outline"
//           onClick={() => navigate('/dashboard/evaluation/templates')}
//           className="text-gray-700 border-gray-300 hover:bg-gray-50"
//         >
//           <Template size={18} className="mr-2" />
//           Gérer les modèles
//         </Button>
//       </div>

//       {/* Formulaire */}
//       <form onSubmit={handleSubmit} encType="multipart/form-data" className="space-y-6">
//         <Card>
//           {/* Section 1 : Informations générales */}
//           <div className="border p-6 rounded bg-gray-50 space-y-6">
//             <h3 className="text-xl font-semibold text-gray-800 mb-4">
//               1. Informations générales
//             </h3>

//             <div className="grid grid-cols-1 md:grid-cols-2 sm:grid-cols-1 gap-6">
//                 {/* Patient */}
//                 <div className="space-y-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="patient-select">
//                       Patient 
//                     </label>
//                     <Select
//                       id="patient-select"
//                       isClearable
//                       isLoading={loadingPatients}
//                       options={patientsOptions}
//                       getOptionLabel={p => `${p.nom.toUpperCase()} ${p.prenom} ${p.telephone ? `(${p.telephone})` : ''}`}
//                       getOptionValue={p => p.id.toString()}
//                       value={selectedPatient}
//                       onChange={val => setSelectedPatient(val as PatientOption)}
//                       placeholder="Recherchez un patient..."
//                       classNamePrefix="react-select"
//                     />
//                     {errors.patient && (
//                       <div className="flex items-center text-red-600 mt-1 text-sm gap-2">
//                         <AlertCircle size={16} /> {errors.patient}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//                 {/* Statut */}
//                 <div className="space-y-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="patient-select">
//                       Statut
//                     </label>
//                     <Select
//                       options={options}
//                       value={options.find(opt => opt.value === formData.statut) || null}
//                       onChange={(selectedOption) => {
//                         handleInputChange("statut", selectedOption ? selectedOption.value : "");
//                       }}
//                       placeholder="Sélectionnez un statut"
//                     />
//                      {errors.statut && (
//                       <p className="text-red-600 text-sm mt-1">{errors.statut}</p>
//                     )}
//                   </div>
//                 </div>
//                 {/* Type d'évaluation */}
//                 <div className="space-y-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="patient-select">
//                       Type d'évaluation
//                     </label>
//                     <div className="flex flex-row space-x-4">
//                       <label className="flex items-center">
//                       <Input
//                         type="radio"
//                         name="type"
//                         value="lettre"
//                         checked={formData.type === "lettre"}
//                         onChange={(e) => handleInputChange("type", e.target.value)}
//                         disabled={loading}
//                         className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
//                       />
//                       <span className="ml-2 text-sm text-gray-700 flex items-center gap-1">
//                         <FileText size={16}  />
//                         Lettre
//                       </span>
//                       </label>
//                       <label className="flex items-center">
//                         <Input
//                           type="radio"
//                           name="type"
//                           value="tableau"
//                           checked={formData.type === "tableau"}
//                           onChange={(e) => handleInputChange("type", e.target.value)}
//                           disabled={loading}
//                           className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
//                         />
//                         <span className="ml-2 text-sm text-gray-700 flex items-center gap-1">
//                           <Table size={16}  />
//                           Tableau
//                         </span>
//                       </label>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* Section Modèles */}
//               {availableTemplates.length > 0 && (
//                 <div className="border-t pt-6">
//                   <div className="bg-blue-50 p-4 rounded-lg">
//                     <h4 className="text-sm font-medium text-blue-900 mb-3 flex items-center gap-2">
//                       <Template size={16} />
//                       Utiliser un modèle existant
//                     </h4>
//                     <Select
//                       isClearable
//                       isLoading={loadingTemplates}
//                       options={availableTemplates}
//                       getOptionLabel={template => `${template.nom}${template.description ? ` - ${template.description}` : ''}`}
//                       getOptionValue={template => template.id.toString()}
//                       value={selectedTemplate}
//                       onChange={(template) => {
//                         if (template) {
//                           applyTemplate(template);
//                         } else {
//                           setSelectedTemplate(null);
//                         }
//                       }}
//                       placeholder={`Choisir un modèle de ${formData.type}...`}
//                       classNamePrefix="react-select"
//                     />
//                     {selectedTemplate && (
//                       <p className="text-sm text-blue-700 mt-2">
//                         ✓ Modèle "{selectedTemplate.nom}" appliqué
//                       </p>
//                     )}
//                   </div>
//                 </div>
//               )}
//           </div>

//           {/* Section 2 : Contenu de l'évaluation */}
//           <div className="border p-6 rounded bg-gray-50 space-y-6">
//             <h3 className="text-xl font-semibold text-gray-800 mb-4">
//               2. Contenu de l'évaluation
//             </h3>
//             <div className="grid grid-cols-1 md:grid-cols-1 sm:grid-cols-1 gap-6">
//               <div className="space-y-4">
//                 {/* Titre/Résumé */}
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="patient-select">
//                     Titre/Résumé 
//                   </label>
//                   <Input
//                     type="text"
//                     value={formData.contenu}
//                     onChange={(e) => handleInputChange("contenu", e.target.value)}
//                     placeholder="Résumé de l'évaluation trimestrielle"
//                     disabled={loading}
//                     className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
//                       errors.contenu ? "border-red-500" : "border-gray-300"
//                     }`}
//                   />
//                   {errors.contenu && (
//                     <p className="mt-1 text-sm text-red-600">{errors.contenu}</p>
//                   )}
//                 </div>
//               </div>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-1 sm:grid-cols-1 gap-6">
//               <div className="space-y-4">
//                 <div>
//                   {formData.type === "lettre" ? (
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">
//                         Contenu de la lettre
//                       </label>
//                       <Textarea
//                         value={formData.contenu_lettre}
//                         onChange={(e) => handleInputChange("contenu_lettre", e.target.value)}
//                         rows={12}
//                         placeholder="Rédigez ici le contenu de la lettre d'évaluation..."
//                         disabled={loading}
//                         className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-vertical ${
//                           errors.contenu_lettre ? "border-red-500" : "border-gray-300"
//                         }`}
//                       />
//                       {errors.contenu_lettre && (
//                         <p className="mt-1 text-sm text-red-600">{errors.contenu_lettre}</p>
//                       )}
//                     </div>
//                   ) : (
//                     <div>
//                       <div className="flex items-center justify-between mb-4">
//                        <label className="block text-sm font-medium text-gray-700 mb-1">
//                           Tableau d'évaluation 
//                         </label>
//                         <Button
//                           type="button"
//                           onClick={addTableLine}
//                           disabled={loading}
//                           className="inline-flex items-center px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
//                         >
//                           <Plus className="h-4 w-4 mr-1" />
//                           Ajouter une ligne
//                         </Button>
//                       </div>

//                       <div className="border border-gray-200 rounded-lg overflow-hidden  space-y-4 ">
//                         <div className="divide-y divide-gray-200">
//                           {tableLines.map((line) => (
//                             <div key={line.id} className="px-4 py-3">
//                               <div className="flex justify-around items-center gap-4">
//                                 {/* Critère */}
//                                 <div className="flex flex-col flex-grow max-w-[40%]">
//                                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                                     Critère
//                                   </label>
//                                   <Input
//                                     type="text"
//                                     disabled={loading}
//                                     value={line.label}
//                                     onChange={(e) => updateTableLine(line.id, "label", e.target.value)}
//                                     placeholder="Nom du critère"
//                                     className="h-10"
//                                   />
//                                 </div>
//                                 {/* Évaluation */}
//                                 <div className="flex flex-col flex-grow max-w-[40%]">
//                                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                                     Évaluation
//                                   </label>
//                                   <Input
//                                     type="text"
//                                     disabled={loading}
//                                     value={line.value}
//                                     onChange={(e) => updateTableLine(line.id, "value", e.target.value)}
//                                     placeholder="Valeur ou description"
//                                     className="h-10"
//                                   />
//                                 </div>
//                                 {/* Bouton suppression */}
//                                 <button
//                                   type="button"
//                                   disabled={tableLines.length === 1 || loading}
//                                   className={`h-10 mt-6 flex items-center justify-center aspect-square p-2 rounded-md transition-colors ${
//                                     tableLines.length === 1 || loading
//                                       ? "text-gray-300 cursor-not-allowed"
//                                       : "text-red-600 hover:bg-red-50"
//                                   }`}
//                                   onClick={() => removeTableLine(line.id)}
//                                   aria-label="Supprimer la ligne"
//                                   style={{ minWidth: '2.5rem', minHeight: '2.5rem' }}
//                                 >
//                                   <Trash2 size={20} />
//                                 </button>
//                               </div>
//                             </div>
//                           ))}
//                         </div>
//                       </div>
//                       {errors.tableau && (
//                         <p className="mt-2 text-sm text-red-600">{errors.tableau}</p>
//                       )}
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* Boutons formulaire */}
//             <div className="flex justify-end space-x-3 pt-6 border-t">
//               <Button variant="outline" onClick={() => navigate(-1)}>
//                 Annuler
//               </Button>
//               <Button type="submit" variant="primary" disabled={loading}>
//                 {loading ? "Enregistrement..." : "Enregistrer"}
//               </Button>
//             </div>
//           </div>
//         </Card>
//       </form>
//     </div>
//   );
// };

// export default EvaluationReportAdd;