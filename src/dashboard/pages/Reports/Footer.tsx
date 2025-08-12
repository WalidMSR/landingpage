import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-gray-200 fixed bottom-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex justify-between items-center text-sm text-gray-600">
          <div>© 2025 Cabinet de Kinésithérapie - Tous droits réservés</div>
          <div>Version 1.0</div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;