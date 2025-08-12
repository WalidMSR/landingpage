import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Plus,
  ArrowLeft,
  AlertCircle,
  FileText,
  Table,
  Trash2,
  Edit3,
  Copy,
  Search,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card } from "../../components/ui-ortho/Card";
import { Button } from "../../components/ui-ortho/Button";
import { Input } from "../../components/ui-ortho/Input";
import { Textarea } from "../../components/ui-ortho/textarea";

interface TemplateTableLine {
  id: string;
  label: string;
  value: string;
}

interface EvaluationTemplate {
  id: string | number;
  nom: string;
  description?: string;
  type: "lettre" | "tableau";
  contenu_lettre?: string;
  lignes_tableau?: TemplateTableLine[];
  created_at?: string;
  updated_at?: string;
}

interface TemplateFormData {
  nom: string;
  description: string;
  type: "lettre" | "tableau";
  contenu_lettre: string;
  lignes_tableau: TemplateTableLine[];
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

const EvaluationTemplateManager: React.FC = () => {
  const navigate = useNavigate();
  
  const [templates, setTemplates] = useState<EvaluationTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EvaluationTemplate | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "lettre" | "tableau">("all");
  
  const [formData, setFormData] = useState<TemplateFormData>({
    nom: "",
    description: "",
    type: "lettre",
    contenu_lettre: "",
    lignes_tableau: [{ id: "1", label: "", value: "" }],
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Charger les modèles
  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const response = await axios.get("/api/evaluations/templates/");
      setTemplates(response.data.results || response.data || []);
    } catch (error) {
      console.error("Erreur lors du chargement des modèles:", error);
      alert("Erreur lors du chargement des modèles");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof TemplateFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const addTableLine = () => {
    setFormData((prev) => ({
      ...prev,
      lignes_tableau: [
        ...prev.lignes_tableau,
        { id: Date.now().toString(), label: "", value: "" },
      ],
    }));
  };

  const removeTableLine = (id: string) => {
    if (formData.lignes_tableau.length > 1) {
      setFormData((prev) => ({
        ...prev,
        lignes_tableau: prev.lignes_tableau.filter((line) => line.id !== id),
      }));
    }
  };

  const updateTableLine = (id: string, field: "label" | "value", value: string) => {
    setFormData((prev) => ({
      ...prev,
      lignes_tableau: prev.lignes_tableau.map((line) =>
        line.id === id ? { ...line, [field]: value } : line
      ),
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.nom.trim()) newErrors.nom = "Le nom est requis";
    if (formData.type === "lettre" && !formData.contenu_lettre.trim()) {
      newErrors.contenu_lettre = "Le contenu de la lettre est requis";
    }
    if (formData.type === "tableau") {
      const incompleteLine = formData.lignes_tableau.find(
        (line) => !line.label.trim() || !line.value.trim()
      );
      if (incompleteLine) {
        newErrors.lignes_tableau = "Toutes les lignes du tableau doivent être complétées";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    const csrfToken = getCookie("csrftoken");

    try {
      const payload = {
        nom: formData.nom,
        description: formData.description,
        type: formData.type,
        contenu_lettre: formData.type === "lettre" ? formData.contenu_lettre : "",
        lignes_tableau:
          formData.type === "tableau"
            ? formData.lignes_tableau.map(({ label, value }) => ({ label, value }))
            : [],
      };

      if (editingTemplate) {
        await axios.put(`/api/evaluations/templates/${editingTemplate.id}/`, payload, {
          withCredentials: true,
          headers: { "X-CSRFToken": csrfToken || "" },
        });
        alert("Modèle mis à jour avec succès !");
      } else {
        await axios.post("/api/evaluations/templates/", payload, {
          withCredentials: true,
          headers: { "X-CSRFToken": csrfToken || "" },
        });
        alert("Modèle créé avec succès !");
      }

      resetForm();
      loadTemplates();
    } catch (error: any) {
      console.error("Erreur lors de la sauvegarde:", error);
      if (error?.response?.data) {
        const apiErrors: Record<string, string> = {};
        for (const key in error.response.data) {
          apiErrors[key] = Array.isArray(error.response.data[key])
            ? error.response.data[key][0]
            : error.response.data[key];
        }
        setErrors(apiErrors);
      } else {
        alert("Une erreur est survenue lors de la sauvegarde.");
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      nom: "",
      description: "",
      type: "lettre",
      contenu_lettre: "",
      lignes_tableau: [{ id: "1", label: "", value: "" }],
    });
    setEditingTemplate(null);
    setShowForm(false);
    setErrors({});
  };

  const handleEdit = (template: EvaluationTemplate) => {
    setFormData({
      nom: template.nom,
      description: template.description || "",
      type: template.type,
      contenu_lettre: template.contenu_lettre || "",
      lignes_tableau: template.lignes_tableau?.length 
        ? template.lignes_tableau 
        : [{ id: "1", label: "", value: "" }],
    });
    setEditingTemplate(template);
    setShowForm(true);
  };

  const handleDuplicate = (template: EvaluationTemplate) => {
    setFormData({
      nom: `${template.nom} (Copie)`,
      description: template.description || "",
      type: template.type,
      contenu_lettre: template.contenu_lettre || "",
      lignes_tableau: template.lignes_tableau?.length 
        ? template.lignes_tableau.map(line => ({ ...line, id: Date.now().toString() + Math.random() }))
        : [{ id: "1", label: "", value: "" }],
    });
    setEditingTemplate(null);
    setShowForm(true);
  };

  const handleDelete = async (templateId: string | number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce modèle ?")) return;

    setLoading(true);
    const csrfToken = getCookie("csrftoken");

    try {
      await axios.delete(`/api/evaluations/templates/${templateId}/`, {
        withCredentials: true,
        headers: { "X-CSRFToken": csrfToken || "" },
      });
      alert("Modèle supprimé avec succès !");
      loadTemplates();
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      alert("Erreur lors de la suppression du modèle");
    } finally {
      setLoading(false);
    }
  };

  const filteredTemplates = templates.filter((template) => {
    const matchesSearch = template.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (template.description && template.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = filterType === "all" || template.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6 mt-16">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            icon={<ArrowLeft size={18} />}
            onClick={() => navigate('/dashboard/evaluation/')}
          >
            Retour
          </Button>
          <h2 className="text-2xl font-bold text-gray-900">Gestion des modèles d'évaluation</h2>
        </div>
        
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus size={18} className="mr-2" />
          {showForm ? "Annuler" : "Nouveau modèle"}
        </Button>
      </div>

      {/* Formulaire de création/édition */}
      {showForm && (
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              {editingTemplate ? "Modifier le modèle" : "Créer un nouveau modèle"}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Informations générales */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom du modèle *
                  </label>
                  <Input
                    type="text"
                    value={formData.nom}
                    onChange={(e) => handleInputChange("nom", e.target.value)}
                    placeholder="Ex: Évaluation trimestrielle standard"
                    disabled={loading}
                    className={errors.nom ? "border-red-500" : ""}
                  />
                  {errors.nom && (
                    <p className="mt-1 text-sm text-red-600">{errors.nom}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <Input
                    type="text"
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    placeholder="Description courte du modèle"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Type de modèle */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type de modèle
                </label>
                <div className="flex space-x-4">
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
                      <FileText size={16} />
                      Modèle de lettre
                    </span>
                  </label>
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
                      <Table size={16} />
                      Modèle de tableau
                    </span>
                  </label>
                </div>
              </div>

              {/* Contenu selon le type */}
              {formData.type === "lettre" ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contenu de la lettre *
                  </label>
                  <Textarea
                    value={formData.contenu_lettre}
                    onChange={(e) => handleInputChange("contenu_lettre", e.target.value)}
                    rows={12}
                    placeholder="Rédigez ici le modèle de lettre d'évaluation..."
                    disabled={loading}
                    className={errors.contenu_lettre ? "border-red-500" : ""}
                  />
                  {errors.contenu_lettre && (
                    <p className="mt-1 text-sm text-red-600">{errors.contenu_lettre}</p>
                  )}
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <label className="block text-sm font-medium text-gray-700">
                      Lignes du tableau *
                    </label>
                    <Button
                      type="button"
                      onClick={addTableLine}
                      disabled={loading}
                      className="bg-green-600 hover:bg-green-700 text-white text-sm"
                    >
                      <Plus size={16} className="mr-1" />
                      Ajouter une ligne
                    </Button>
                  </div>

                  <div className="border border-gray-200 rounded-lg overflow-hidden space-y-4">
                    <div className="divide-y divide-gray-200">
                      {formData.lignes_tableau.map((line) => (
                        <div key={line.id} className="px-4 py-3">
                          <div className="flex justify-around items-center gap-4">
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
                                className="h-10"
                              />
                            </div>
                            <div className="flex flex-col flex-grow max-w-[40%]">
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Valeur par défaut
                              </label>
                              <Input
                                type="text"
                                disabled={loading}
                                value={line.value}
                                onChange={(e) => updateTableLine(line.id, "value", e.target.value)}
                                placeholder="Valeur ou description par défaut"
                                className="h-10"
                              />
                            </div>
                            <button
                              type="button"
                              disabled={formData.lignes_tableau.length === 1 || loading}
                              className={`h-10 mt-6 flex items-center justify-center aspect-square p-2 rounded-md transition-colors ${
                                formData.lignes_tableau.length === 1 || loading
                                  ? "text-gray-300 cursor-not-allowed"
                                  : "text-red-600 hover:bg-red-50"
                              }`}
                              onClick={() => removeTableLine(line.id)}
                            >
                              <Trash2 size={20} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {errors.lignes_tableau && (
                    <p className="mt-2 text-sm text-red-600">{errors.lignes_tableau}</p>
                  )}
                </div>
              )}

              {/* Boutons */}
              <div className="flex justify-end space-x-3 pt-6 border-t">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Annuler
                </Button>
                <Button type="submit" variant="primary" disabled={loading}>
                  {editingTemplate ? "Mettre à jour" : "Créer le modèle"}
                </Button>
              </div>
            </form>
          </div>
        </Card>
      )}

      {/* Liste des modèles */}
      {!showForm && (
        <Card>
          <div className="p-6">
            {/* Filtres et recherche */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex-1">
                <div className="relative">
                  <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Rechercher un modèle..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={filterType === "all" ? "primary" : "outline"}
                  onClick={() => setFilterType("all")}
                  className="text-sm"
                >
                  Tous
                </Button>
                <Button
                  variant={filterType === "lettre" ? "primary" : "outline"}
                  onClick={() => setFilterType("lettre")}
                  className="text-sm"
                >
                  <FileText size={16} className="mr-1" />
                  Lettres
                </Button>
                <Button
                  variant={filterType === "tableau" ? "primary" : "outline"}
                  onClick={() => setFilterType("tableau")}
                  className="text-sm"
                >
                  <Table size={16} className="mr-1" />
                  Tableaux
                </Button>
              </div>
            </div>

            {/* Grille des modèles */}
            {loading ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Chargement des modèles...</p>
              </div>
            ) : filteredTemplates.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  {searchTerm || filterType !== "all" 
                    ? "Aucun modèle ne correspond à vos critères"
                    : "Aucun modèle créé pour le moment"
                  }
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTemplates.map((template) => (
                  <div
                    key={template.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {template.type === "lettre" ? (
                          <FileText size={18} className="text-blue-600" />
                        ) : (
                          <Table size={18} className="text-green-600" />
                        )}
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          template.type === "lettre" 
                            ? "bg-blue-100 text-blue-800" 
                            : "bg-green-100 text-green-800"
                        }`}>
                          {template.type}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleEdit(template)}
                          className="p-1 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                          title="Modifier"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          onClick={() => handleDuplicate(template)}
                          className="p-1 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded"
                          title="Dupliquer"
                        >
                          <Copy size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(template.id)}
                          className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"
                          title="Supprimer"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    
                    <h4 className="font-medium text-gray-900 mb-2">{template.nom}</h4>
                    {template.description && (
                      <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                    )}
                    
                    <div className="text-xs text-gray-500">
                      {template.type === "tableau" && template.lignes_tableau && (
                        <p>{template.lignes_tableau.length} ligne(s)</p>
                      )}
                      {template.created_at && (
                        <p>Créé le {new Date(template.created_at).toLocaleDateString("fr-FR")}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};

export default EvaluationTemplateManager;