import React, { useState } from 'react';
import { Trash2, Type, Table, BarChart3, GripVertical, Bold, Italic, Underline } from 'lucide-react';
import { Input } from "../../components/ui-ortho/Input";



interface ContentSection {
  id: string;
  type: 'title' | 'paragraph' | 'table' | 'chart';
  data: any;
}

interface ContentEditorProps {
  content: ContentSection[];
  onChange: (content: ContentSection[]) => void;
}

const ContentEditor: React.FC<ContentEditorProps> = ({ content, onChange }) => {
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  const addSection = (type: ContentSection['type']) => {
    const newSection: ContentSection = {
      id: Date.now().toString(),
      type,
      data: getDefaultData(type)
    };
    onChange([...content, newSection]);
  };

  const getDefaultData = (type: ContentSection['type']) => {
    switch (type) {
      case 'title':
        return { text: '', level: 1 };
      case 'paragraph':
        return { text: '', formatting: { bold: false, italic: false, underline: false } };
      case 'table':
        return { 
          rows: 3, 
          cols: 3, 
          data: Array(3).fill(null).map(() => Array(3).fill(''))
        };
      case 'chart':
        return { 
          type: 'box',
          title: 'Graphique',
          data: [
            { label: 'Série 1', value: 10 },
            { label: 'Série 2', value: 20 },
            { label: 'Série 3', value: 15 }
          ]
        };
      default:
        return {};
    }
  };

  const updateSection = (id: string, newData: any) => {
    const updatedContent = content.map(section =>
      section.id === id ? { ...section, data: newData } : section
    );
    onChange(updatedContent);
  };

  const removeSection = (id: string) => {
    onChange(content.filter(section => section.id !== id));
  };

  const moveSection = (fromIndex: number, toIndex: number) => {
    const newContent = [...content];
    const [movedItem] = newContent.splice(fromIndex, 1);
    newContent.splice(toIndex, 0, movedItem);
    onChange(newContent);
  };

  const handleDragStart = (e: React.DragEvent, id: string, index: number) => {
    setDraggedItem(id);
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    const dragIndex = parseInt(e.dataTransfer.getData('text/plain'));
    if (dragIndex !== dropIndex) {
      moveSection(dragIndex, dropIndex);
    }
    setDraggedItem(null);
  };

  const renderTitleEditor = (section: ContentSection, index: number) => (
    <div key={section.id} className="border rounded-lg p-4 bg-gray-50">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          // ...existing code...
<span
  draggable
  onDragStart={(e) => handleDragStart(e, section.id, index)}
  className="cursor-move"
>
  <GripVertical className="h-4 w-4 text-gray-400" />
</span>
// ...existing code...
          <Type className="h-4 w-4 text-blue-600" />
          <span className="font-medium text-gray-700">Titre</span>
        </div>
        <button
          onClick={() => removeSection(section.id)}
          className="text-red-600 hover:text-red-800"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Niveau</label>
          <select
            value={section.data.level}
            onChange={(e) => updateSection(section.id, { ...section.data, level: parseInt(e.target.value) })}
            className="w-32 px-3 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
          >
            <option value={1}>H1</option>
            <option value={2}>H2</option>
            <option value={3}>H3</option>
          </select>
        </div>
        <Input
          type="text"
          value={section.data.text}
          onChange={(e) => updateSection(section.id, { ...section.data, text: e.target.value })}
          placeholder="Titre de la section"
          
        />
      </div>
    </div>
  );

  const renderParagraphEditor = (section: ContentSection, index: number) => (
    <div key={section.id} className="border rounded-lg p-4 bg-gray-50">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          // ...existing code...
          <span
            draggable
            onDragStart={(e) => handleDragStart(e, section.id, index)}
            className="cursor-move"
          >
            <GripVertical className="h-4 w-4 text-gray-400" />
          </span>


          <Type className="h-4 w-4 text-green-600" />
          <span className="font-medium text-gray-700">Paragraphe</span>
        </div>
        <button
          onClick={() => removeSection(section.id)}
          className="text-red-600 hover:text-red-800"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <div className="space-y-3">
        <div className="flex gap-2">
          <button
            onClick={() => updateSection(section.id, { 
              ...section.data, 
              formatting: { ...section.data.formatting, bold: !section.data.formatting.bold }
            })}
            className={`p-2 rounded ${section.data.formatting.bold ? 'bg-blue-200 text-blue-800' : 'bg-gray-200'}`}
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            onClick={() => updateSection(section.id, { 
              ...section.data, 
              formatting: { ...section.data.formatting, italic: !section.data.formatting.italic }
            })}
            className={`p-2 rounded ${section.data.formatting.italic ? 'bg-blue-200 text-blue-800' : 'bg-gray-200'}`}
          >
            <Italic className="h-4 w-4" />
          </button>
          <button
            onClick={() => updateSection(section.id, { 
              ...section.data, 
              formatting: { ...section.data.formatting, underline: !section.data.formatting.underline }
            })}
            className={`p-2 rounded ${section.data.formatting.underline ? 'bg-blue-200 text-blue-800' : 'bg-gray-200'}`}
          >
            <Underline className="h-4 w-4" />
          </button>
        </div>
        <textarea
          value={section.data.text}
          onChange={(e) => updateSection(section.id, { ...section.data, text: e.target.value })}
          placeholder="Contenu du paragraphe"
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
        />
      </div>
    </div>
  );

  const renderTableEditor = (section: ContentSection, index: number) => (
    <div key={section.id} className="border rounded-lg p-4 bg-gray-50">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span
            draggable
            onDragStart={(e) => handleDragStart(e, section.id, index)}
            className="cursor-move"
          >
            <GripVertical className="h-4 w-4 text-gray-400" />
          </span>
          <Table className="h-4 w-4 text-purple-600" />
          <span className="font-medium text-gray-700">Tableau</span>
        </div>
        <button
          onClick={() => removeSection(section.id)}
          className="text-red-600 hover:text-red-800"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <div className="space-y-3">
        <div className="flex gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lignes</label>
            <Input
              type="number"
              min="1"
              max="10"
              value={section.data.rows}
              onChange={(e) => {
                const rows = parseInt(e.target.value);
                const newData = Array(rows).fill(null).map((_, i) => 
                  section.data.data[i] || Array(section.data.cols).fill('')
                );
                updateSection(section.id, { ...section.data, rows, data: newData });
              }}
              // className="w-20 px-3 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Colonnes</label>
            <Input
              type="number"
              min="1"
              max="10"
              value={section.data.cols}
              onChange={(e) => {
                const cols = parseInt(e.target.value);
                const newData = section.data.data.map((row: string[]) => {
                  const newRow = Array(cols).fill('');
                  for (let i = 0; i < Math.min(row.length, cols); i++) {
                    newRow[i] = row[i];
                  }
                  return newRow;
                });
                updateSection(section.id, { ...section.data, cols, data: newData });
              }}
              // className="w-20 px-3 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300">
            {section.data.data.map((row: string[], rowIndex: number) => (
              <tr key={rowIndex}>
                {row.map((cell: string, colIndex: number) => (
                  <td key={colIndex} className="border border-gray-300 p-1">
                    <Input
                      type="text"
                      value={cell}
                      onChange={(e) => {
                        const newData = [...section.data.data];
                        newData[rowIndex][colIndex] = e.target.value;
                        updateSection(section.id, { ...section.data, data: newData });
                      }}
                      // className="w-full px-2 py-1 text-sm border-none focus:ring-1 focus:ring-blue-500"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </table>
        </div>
      </div>
    </div>
  );

  const renderChartEditor = (section: ContentSection, index: number) => (
    <div key={section.id} className="border rounded-lg p-4 bg-gray-50">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          // ...existing code...
<span
  draggable
  onDragStart={(e) => handleDragStart(e, section.id, index)}
  className="cursor-move"
>
  <GripVertical className="h-4 w-4 text-gray-400" />
</span>

          <BarChart3 className="h-4 w-4 text-orange-600" />
          <span className="font-medium text-gray-700">Graphique</span>
        </div>
        <button
          onClick={() => removeSection(section.id)}
          className="text-red-600 hover:text-red-800"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <div className="space-y-3">
        <Input
          type="text"
          value={section.data.title}
          onChange={(e) => updateSection(section.id, { ...section.data, title: e.target.value })}
          placeholder="Titre du graphique"
          // className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
        />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Données</label>
          {section.data.data.map((item: any, itemIndex: number) => (
            <div key={itemIndex} className="flex gap-2 mb-2">
              <Input
                type="text"
                value={item.label}
                onChange={(e) => {
                  const newData = [...section.data.data];
                  newData[itemIndex].label = e.target.value;
                  updateSection(section.id, { ...section.data, data: newData });
                }}
                placeholder="Label"
                // className="flex-1 px-3 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              />
              <Input
                type="number"
                value={item.value}
                onChange={(e) => {
                  const newData = [...section.data.data];
                  newData[itemIndex].value = parseFloat(e.target.value) || 0;
                  updateSection(section.id, { ...section.data, data: newData });
                }}
                placeholder="Valeur"
                // className="w-24 px-3 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={() => {
                  const newData = section.data.data.filter((_: any, i: number) => i !== itemIndex);
                  updateSection(section.id, { ...section.data, data: newData });
                }}
                className="text-red-600 hover:text-red-800"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button
            onClick={() => {
              const newData = [...section.data.data, { label: '', value: 0 }];
              updateSection(section.id, { ...section.data, data: newData });
            }}
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            + Ajouter une donnée
          </button>
        </div>
      </div>
    </div>
  );

  const renderSectionEditor = (section: ContentSection, index: number) => {
    const commonProps = {
      onDragOver: handleDragOver,
      onDrop: (e: React.DragEvent) => handleDrop(e, index)
    };

    switch (section.type) {
      case 'title':
        return <div {...commonProps}>{renderTitleEditor(section, index)}</div>;
      case 'paragraph':
        return <div {...commonProps}>{renderParagraphEditor(section, index)}</div>;
      case 'table':
        return <div {...commonProps}>{renderTableEditor(section, index)}</div>;
      case 'chart':
        return <div {...commonProps}>{renderChartEditor(section, index)}</div>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => addSection('title')}
          className="flex items-center gap-2 px-3 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
        >
          <Type className="h-4 w-4" />
          Titre
        </button>
        <button
          onClick={() => addSection('paragraph')}
          className="flex items-center gap-2 px-3 py-2 bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors"
        >
          <Type className="h-4 w-4" />
          Paragraphe
        </button>
        <button
          onClick={() => addSection('table')}
          className="flex items-center gap-2 px-3 py-2 bg-purple-100 text-purple-700 rounded-md hover:bg-purple-200 transition-colors"
        >
          <Table className="h-4 w-4" />
          Tableau
        </button>
        <button
          onClick={() => addSection('chart')}
          className="flex items-center gap-2 px-3 py-2 bg-orange-100 text-orange-700 rounded-md hover:bg-orange-200 transition-colors"
        >
          <BarChart3 className="h-4 w-4" />
          Graphique
        </button>
      </div>

      <div className="space-y-4">
        {content.map((section, index) => renderSectionEditor(section, index))}
      </div>

      {content.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>Aucun contenu ajouté. Utilisez les boutons ci-dessus pour ajouter des sections.</p>
        </div>
      )}
    </div>
  );
};

export default ContentEditor;