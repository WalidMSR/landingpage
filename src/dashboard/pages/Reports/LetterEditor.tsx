import React, { useState, useEffect } from "react";
import { ChevronDown,Plus, ChevronRight, Save, Eye, X, ArrowLeft} from 'lucide-react';
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui-ortho/Button";
import { Input } from "../../components/ui-ortho/Input";
import  Select from "react-select";

import ContentEditor from './ContentEditor';
import AdvancedLetterPreview from './AdvancedLetterPreview';

interface CollapsibleSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}
type PatientOption = {
  id: number;
  nom: string;
  prenom: string;
  telephone?: string;
};

interface ContentSection {
  id: string;
  type: 'title' | 'paragraph' | 'table' | 'chart';
  data: any;
}

interface LetterTemplate {
  headerLeft: string[];
  headerRight: string[];
  logo: string;
  title: string; // Added title for the report
  subject: string;
  content: ContentSection[];
  signature: string;
  footerLeft: string;
  footerRight: string;
  removeSignatureBackground: boolean;
}

interface LetterEditorProps {
  template: LetterTemplate;
  onTemplateChange: (template: LetterTemplate) => void;
  onSave: () => void;
  title: string;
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


const LetterEditor: React.FC<LetterEditorProps> = ({ template, onTemplateChange, onSave, title }) => {
  const navigate = useNavigate();
  const [patientsOptions, setPatientsOptions] = useState<PatientOption[]>([]);
  const [loadingPatients, setLoadingPatients] = useState<boolean>(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientOption | null>(null);
  


  const handleFileUpload = (field: 'logo' | 'signature', event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        onTemplateChange({
          ...template,
          [field]: e.target?.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  
  const addHeaderLine = (side: 'left' | 'right') => {
    if (side === 'left') {
      onTemplateChange({
        ...template,
        headerLeft: [...template.headerLeft, '']
      });
    } else {
      onTemplateChange({
        ...template,
        headerRight: [...template.headerRight, '']
      });
    }
  };

  const removeHeaderLine = (side: 'left' | 'right', index: number) => {
    if (side === 'left') {
      const newHeaderLeft = template.headerLeft.filter((_, i) => i !== index);
      onTemplateChange({
        ...template,
        headerLeft: newHeaderLeft
      });
    } else {
      const newHeaderRight = template.headerRight.filter((_, i) => i !== index);
      onTemplateChange({
        ...template,
        headerRight: newHeaderRight
      });
    }
  };

  const updateHeaderLine = (side: 'left' | 'right', index: number, value: string) => {
    if (side === 'left') {
      const newHeaderLeft = [...template.headerLeft];
      newHeaderLeft[index] = value;
      onTemplateChange({
        ...template,
        headerLeft: newHeaderLeft
      });
    } else {
      const newHeaderRight = [...template.headerRight];
      newHeaderRight[index] = value;
      onTemplateChange({
        ...template,
        headerRight: newHeaderRight
      });
    }
  };

  useEffect(() => {
    setLoadingPatients(true);
  
    const token = localStorage.getItem('access_token');
  
    fetch("/api/patients/", {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error('Erreur HTTP ' + res.status);
        }
        return res.json();
      })
      .then((data) => setPatientsOptions(data))
      .catch(() => alert("Erreur lors du chargement des patients"))
      .finally(() => setLoadingPatients(false));
  }, []);
  
  
    
  return (
    <div>
      {/* Titre de la section : Nouveau rapport diagnostic */}
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          icon={<ArrowLeft size={18} />}
          onClick={() => navigate(-1)}
        >
          Retour
        </Button>
        <h2 className="text-2xl font-bold text-gray-900">Nouveau rapport diagnostic</h2>
      </div>
      <form className='space-y-6'>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">  
          {/* Left Column - Form */}
          <div className="bg-white rounded-lg shadow-md p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">{title}</h3>
              <Button
                onClick={onSave}
                icon={<Save size={18} />}
              >
                Enregistrer
              </Button>
            </div>

            <div className="space-y-6">
              {/* patient */}
              <div className="grid grid-cols-1 md:grid-cols-1 sm:grid-cols-1 gap-6">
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
                  </div>
                </div>
              </div>
              
              {/* Template Editor */}

              {/* Dans cette section je dois active rle mode basic et pro 
              basi container : objet contenu 
              pro : cotenu plus avancé ou je peux inserer des texte parag tab  */}
              <div className="border p-6 rounded bg-gray-50 space-y-6">
                {/* Header */}
                {/* <CollapsibleSection title="En tete" defaultOpen={true}> */}
                <section className="border p-6 rounded bg-gray-50 space-y-6">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">
                      En-tête
                    </h3>
                    <div className="grid grid-cols-2 gap-6">
                      {/* Left Header */}
                      <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-600 mb-1">Informations du cabinet</label>
                        {template.headerLeft.map((line, index) => (
                          
                          <div key={index} className="flex gap-2 mb-2">
                            <Input
                              type="text"
                              value={line}
                              onChange={(e) => updateHeaderLine('left', index, e.target.value)}
                              placeholder={`Ligne ${index + 1}`}
                            />
                            <button
                              onClick={() => removeHeaderLine('left', index)}
                              title="Supprimer la ligne"
                              className="px-2 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
                            >
                              <X size={18} />
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={() => addHeaderLine('left')}
                          className="text-sm text-blue-600 hover:text-blue-800"
                        >
                          + Ajouter ligne
                        </button>
                      </div>
                      {/* Right Header */}
                      <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Informations du patient</label>
                        {template.headerRight.map((line, index) => (
                          <div key={index} className="flex gap-2 mb-2">
                            <input
                              type="text"
                              value={line}
                              onChange={(e) => updateHeaderLine('right', index, e.target.value)}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder={`Ligne ${index + 1}`}
                            />
                            <button
                              onClick={() => removeHeaderLine('right', index)}
                              className="px-2 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
                              title="Supprimer la ligne"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={() => addHeaderLine('right')}
                          className="text-sm text-blue-600 hover:text-blue-800"
                        >
                          + Ajouter ligne
                        </button>
                      </div>
                  </div>
                </section>
                {/* </CollapsibleSection>  */}

                {/* Container */}
                {/* <CollapsibleSection title="Contenu de la lettre" defaultOpen={true}> */}
                  <section className="border p-6 rounded bg-gray-50 space-y-6">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">
                      Contenu de la lettre
                    </h3>
                    {/* Title of report */}
                    <div className="space-y-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Titre du rapport
                      </label>
                      <Input
                        type="text"
                        value={template.subject}
                        onChange={(e) => onTemplateChange({ ...template, subject: e.target.value })}
                        // className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Objet de la lettre"
                      />
                    </div>


                    {/* Subject */}
                    <div className="space-y-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Objet
                      </label>
                      <Input
                        type="text"
                        value={template.subject}
                        onChange={(e) => onTemplateChange({ ...template, subject: e.target.value })}
                        // className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Objet de la lettre"
                      />
                    </div>

                    {/* Content */}
                    <div className="space-y-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Contenu</label>
                      <ContentEditor
                        content={template.content}
                        onChange={(content) => {
                          console.log('ContentEditor onChange:', content);
                          onTemplateChange({ ...template, content });
                        }}
                      />

                    </div>
                  </section>
                {/* </CollapsibleSection> */}

                {/* Logo and Signature */}
                <section className="border p-6 rounded bg-gray-50 space-y-6">
                  {/* Logo */}
                  <div className="space-y-4">  
                    {/*  Logo */}
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Logo
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload('logo', e)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    {template.logo && (
                      <div className="mt-2 flex items-center gap-2">
                        <img src={template.logo} alt="Logo preview" className="h-16 w-16 object-contain border rounded" />
                        <button
                          onClick={() => onTemplateChange({ ...template, logo: '' })}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          Supprimer
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Signature */}
                  <div className="space-y-4">
                    <label className="block text-sm font-medium text-gray-600 mb-2">
                      Signature/Cachet
                    </label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload('signature', e)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    {template.signature && (
                      <div className="mt-2 space-y-2">
                        <div className="flex items-center gap-2">
                          <img src={template.signature} alt="Signature preview" className="h-16 w-20 object-contain border rounded" />
                          <button
                            onClick={() => onTemplateChange({ ...template, signature: '' })}
                            className="text-red-600 hover:text-red-800 text-sm"
                          >
                            Supprimer
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="removeBackground"
                            checked={template.removeSignatureBackground}
                            onChange={(e) => onTemplateChange({ ...template, removeSignatureBackground: e.target.checked })}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <label htmlFor="removeBackground" className="text-sm text-gray-700">
                            Supprimer le fond blanc
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                </section>

                {/* Footer */}
                <section className="border p-6 rounded bg-gray-50 space-y-6">
                  <h3 className="text-xl font-semibold text-gray-800 mb-4">
                    Pied de page
                  </h3>

                  <div className="grid grid-cols-2 gap-6">
                    {/* Left Footer */}
                    <div className="space-y-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Gauche (optionel)</label>
                      <Input
                        value={template.footerLeft}
                        onChange={(e) => onTemplateChange({ ...template, footerLeft: e.target.value })}
                      />
                    </div>
                    <div className="space-y-4">
                      {/* Right Footer */}
                      <label className="block text-sm font-medium text-gray-700 mb-1">Site </label>
                      <Input
                        value="Généré par OrthoCabinet.com"   // valeur fixe
                        readOnly                 // empêche la modification par l'utilisateur
                        className="cursor-not-allowed bg-gray-100"  // optionnel : style visuel pour montrer que c'est désactivé
                      />
                    </div>
                  </div>
                </section>
              </div>

            </div>
          </div>

          {/* Right Column - Preview */}
          <div className="overflow-y-auto">
            <div className="flex items-center gap-2 mb-4">
              <Eye className="h-5 w-5 text-gray-600" />
              <h3 className="text-lg font-semibold text-gray-700">Aperçu</h3>
            </div>
            <AdvancedLetterPreview template={template} />
          </div>
        </div>
      </form>
    </div>
  );
};

export default LetterEditor;