import React from 'react';

interface ContentSection {
  id: string;
  type: 'title' | 'paragraph' | 'table' | 'chart';
  data: any;
}

interface LetterTemplate {
  headerLeft: string[];
  headerRight: string[];
  logo: string;
  subject: string;
  content: ContentSection[];
  signature: string;
  footerLeft: string;
  footerRight: string;
  removeSignatureBackground: boolean;
}

interface AdvancedLetterPreviewProps {
  template: LetterTemplate;
}

const AdvancedLetterPreview: React.FC<AdvancedLetterPreviewProps> = ({ template }) => {
  const renderChart = (chartData: any) => {
    const maxValue = Math.max(...chartData.data.map((item: any) => item.value));
    
    return (
      <div className="my-4">
        <h4 className="font-semibold text-gray-800 mb-3 text-center">{chartData.title}</h4>
        <div className="space-y-2">
          {chartData.data.map((item: any, index: number) => (
            <div key={index} className="flex items-center gap-3">
              <div className="w-20 text-sm text-gray-600 text-right">{item.label}</div>
              <div className="flex-1 bg-gray-200 rounded-full h-6 relative">
                <div
                  className="bg-blue-500 h-6 rounded-full flex items-center justify-end pr-2"
                  style={{ width: `${(item.value / maxValue) * 100}%` }}
                >
                  <span className="text-white text-xs font-medium">{item.value}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderTable = (tableData: any) => (
    <div className="my-4 overflow-x-auto">
      <table className="w-full border-collapse border border-gray-400">
        {tableData.data.map((row: string[], rowIndex: number) => (
          <tr key={rowIndex} className={rowIndex === 0 ? 'bg-gray-100' : ''}>
            {row.map((cell: string, colIndex: number) => (
              <td key={colIndex} className="border border-gray-400 px-3 py-2 text-sm">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </table>
    </div>
  );

  const renderContent = (sections: ContentSection[]) => {
    return sections.map((section) => {
      switch (section.type) {
        case 'title':
          const HeadingTag = `h${section.data.level}` as keyof JSX.IntrinsicElements;
          const headingClasses = {
            1: 'text-xl font-bold text-gray-900 mt-6 mb-3',
            2: 'text-lg font-semibold text-gray-800 mt-5 mb-2',
            3: 'text-base font-medium text-gray-700 mt-4 mb-2'
          };
          return (
            <HeadingTag key={section.id} className={headingClasses[section.data.level as keyof typeof headingClasses]}>
              {section.data.text}
            </HeadingTag>
          );
        
        case 'paragraph':
          const formatClasses = [];
          if (section.data.formatting.bold) formatClasses.push('font-bold');
          if (section.data.formatting.italic) formatClasses.push('italic');
          if (section.data.formatting.underline) formatClasses.push('underline');
          
          return (
            <p key={section.id} className={`text-gray-700 leading-relaxed mb-4 ${formatClasses.join(' ')}`}>
              {section.data.text}
            </p>
          );
        
        case 'table':
          return <div key={section.id}>{renderTable(section.data)}</div>;
        
        case 'chart':
          return <div key={section.id}>{renderChart(section.data)}</div>;
        
        default:
          return null;
      }
    });
  };

  // Calculate if content needs multiple pages (simplified logic)
  const contentHeight = template.content.length * 100; // Rough estimation
  const pageHeight = 800;
  const needsMultiplePages = contentHeight > pageHeight;

  const renderPage = (pageContent: ContentSection[], pageNumber: number, isLastPage: boolean) => (
    <div key={pageNumber} className="bg-white p-8 shadow-lg rounded-lg border relative flex flex-col page-break-after" style={{ minHeight: '800px', marginBottom: needsMultiplePages ? '20px' : '0' }}>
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

      {/* Header - only on first page */}
      {pageNumber === 1 && (
        <>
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
        </>
      )}

      <div className="relative z-10 flex-1 flex flex-col">
        {/* Subject - only on first page */}
        {pageNumber === 1 && template.subject && (
          <div className="mb-6">
            <div className="font-bold text-gray-800">Objet: {template.subject}</div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 mb-8">
          {renderContent(pageContent)}
        </div>

        {/* Signature - only on last page */}
        {isLastPage && template.signature && (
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
        <div className="text-xs text-gray-500 flex gap-4">
          <span>{template.footerRight}</span>
          {needsMultiplePages && <span>Page {pageNumber}</span>}
        </div>
      </div>
    </div>
  );

  // Simple pagination logic - split content into pages
  if (needsMultiplePages) {
    const itemsPerPage = Math.ceil(pageHeight / 100);
    const pages = [];
    
    for (let i = 0; i < template.content.length; i += itemsPerPage) {
      const pageContent = template.content.slice(i, i + itemsPerPage);
      const pageNumber = Math.floor(i / itemsPerPage) + 1;
      const isLastPage = i + itemsPerPage >= template.content.length;
      pages.push(renderPage(pageContent, pageNumber, isLastPage));
    }
    
    return <div className="space-y-5">{pages}</div>;
  }

  // Single page
  return renderPage(template.content, 1, true);
};

export default AdvancedLetterPreview;