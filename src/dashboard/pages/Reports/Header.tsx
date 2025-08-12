import React from 'react';
import { Stethoscope } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200 fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center gap-3">
          <Stethoscope className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Interface de gestion médicale</h1>
            <p className="text-sm text-gray-600">Gestion des séances, rapports et correspondances</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;