import React, { useState, useEffect } from 'react';
// import Header from './Header';
// import Footer from './Footer';
import LetterEditor from './LetterEditor';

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

const AddDiagnosticReport: React.FC = () => {
  

  const [letterTemplate, setLetterTemplate] = useState<LetterTemplate>({
    headerLeft: ['Cabinet de Kinésithérapie', 'Dr. Martin Dupont'],
    headerRight: ['123 Rue de la Santé', '75001 Paris', 'Tél: 01 23 45 67 89'],
    logo: '',
    title: '',
    subject: '',
    content: [],
    signature: '',
    footerLeft: 'N° SIRET: 12345678901234',
    footerRight: 'email@cabinet-kine.fr',
    removeSignatureBackground: false
  });

  // Separate template for content-only changes
  const [documentTemplate, setDocumentTemplate] = useState<LetterTemplate>({
    ...letterTemplate,
    subject: '',
    content: []
  });

  
  // Load saved data on component mount
  useEffect(() => {
    const savedTemplate = localStorage.getItem('letterTemplate');
    console.log('[AddDiagnosticReport] Load saved template:', savedTemplate);
    if (savedTemplate) {
      const template = JSON.parse(savedTemplate);
      setLetterTemplate(template);
      setDocumentTemplate({
        ...template,
        subject: '',
        content: [],
      });
      console.log('[AddDiagnosticReport] Template applied:', template);
    }
  }, []);
  

  // Save template data (only header, footer, logo, signature)
  const saveTemplate = () => {
    const templateToSave = {
      ...letterTemplate,
      subject: '', // Reset subject and content
      content: []
    };
    localStorage.setItem('letterTemplate', JSON.stringify(templateToSave));
    alert('Template sauvegardé avec succès!');
  };

  // Update document template for previews while preserving base template
  const updateDocumentTemplate = (updates: Partial<LetterTemplate>) => {
    setDocumentTemplate(prev => {
      const newTemplate = { ...prev, ...updates };
      console.log('[AddDiagnosticReport] documentTemplate updated:', newTemplate);
      return newTemplate;
    });
  };
  

  // Update the base template (header, footer, logo, signature)
  const updateBaseTemplate = (template: LetterTemplate) => {
    setLetterTemplate(template);
    setDocumentTemplate(template);
  };

  const renderContent = () => {
    
    console.log('documentTemplate', documentTemplate);
    return (
      <LetterEditor
        template={documentTemplate}
        onTemplateChange={updateDocumentTemplate}
        onSave={saveTemplate}
        title="Éditeur de diagnostic"
      />
    );
      
    
  };

  return (
    <div className="space-y-6 mt-16">
      {/* <Header /> */}
      
      {/* Lettre */}
      <div>
        {renderContent()}
      </div>
        
      
      
      {/* <Footer /> */}
    </div>
  );
}

export default AddDiagnosticReport;