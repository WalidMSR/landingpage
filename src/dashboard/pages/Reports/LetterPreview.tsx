import React from 'react';

interface LetterTemplate {
  headerLeft: string[];
  headerRight: string[];
  logo: string;
  subject: string;
  content: string;
  signature: string;
  footerLeft: string;
  footerRight: string;
  removeSignatureBackground: boolean;
}

interface LetterPreviewProps {
  template: LetterTemplate;
}

const LetterPreview: React.FC<LetterPreviewProps> = ({ template }) => {
  return (
    <div className="bg-white p-8 shadow-lg rounded-lg border relative flex flex-col" style={{ minHeight: '800px' }}>
      {/* Background Logo Watermark */}
      {template.logo && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <img
            src={template.logo}
            alt="Logo Background"
            className="max-h-96 max-w-96 object-contain opacity-10"
          />
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between mb-6">
        <div>
          {template.headerLeft.map((line, index) => (
            line && <div key={index} className="text-sm font-medium text-gray-800">{line}</div>
          ))}
        </div>
        <div className="text-right">
          {template.headerRight.map((line, index) => (
            line && <div key={index} className="text-sm text-gray-600">{line}</div>
          ))}
        </div>
      </div>

      <hr className="my-6" />

      <div className="relative z-10 flex-1 flex flex-col">
        {/* Subject */}
        {template.subject && (
          <div className="mb-6">
            <div className="font-bold text-gray-800">Objet: {template.subject}</div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 mb-8 text-gray-700 leading-relaxed whitespace-pre-wrap">
          {template.content}
        </div>

        {/* Signature */}
        {template.signature && (
          <div className="mb-6 flex justify-end">
            <img 
              src={template.signature} 
              alt="Signature" 
              className={`max-h-20 max-w-40 object-contain ${
                template.removeSignatureBackground ? 'mix-blend-multiply' : ''
              }`}
              style={template.removeSignatureBackground ? { filter: 'contrast(1.2)' } : {}}
            />
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex justify-between pt-6 border-t relative z-10 mt-auto">
        <div className="text-xs text-gray-500">{template.footerLeft}</div>
        <div className="text-xs text-gray-500">{template.footerRight}</div>
      </div>
    </div>
  );
};

export default LetterPreview;