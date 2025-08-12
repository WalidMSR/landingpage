import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Button } from '../ui-ortho/Button';

export const Layout: React.FC = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const location = useLocation();
  const [isTablet, setIsTablet] = useState(window.innerWidth < 1024 && window.innerWidth >= 640);
  useEffect(() => {
    const checkScreenSize = () => {
      setIsTablet(window.innerWidth < 1024 && window.innerWidth >= 640);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile && !sidebarOpen) {
        setSidebarOpen(true);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [sidebarOpen]);

  // Toggle sidebar
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="h-screen flex overflow-hidden bg-gray-50">
      {/* Mobile burger menu - only show when sidebar is closed and on mobile */}
      {isMobile && !sidebarOpen && (
        <div className="fixed top-4 left-4 z-50">
          <Button
            variant="outline"
            size="sm"
            icon={<Menu size={20} />}
            onClick={toggleSidebar}
            className="bg-white shadow-lg"
          >
            Toggle Sidebar
          </Button>
        </div>
      )}

      {/* Sidebar with divider */}
      <div className={`flex ${isMobile ? 'absolute inset-y-0 left-0 z-40' : 'relative'}`}>
        <Sidebar 
          isMobile={isMobile} 
          isOpen={sidebarOpen} 
          toggleSidebar={toggleSidebar} 
        />
        {/* Vertical divider */}
        {!isMobile && sidebarOpen && (
          <div className="w-px bg-gray-200" />
        )}
      </div>
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className={`flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 ${isMobile && !sidebarOpen ? 'pt-16' : ''}`}>
          <div className={`mx-auto transition-all duration-300 ease-in-out ${sidebarOpen && (!isMobile && !isTablet)? 'ml-64' : ''}`}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};