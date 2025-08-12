import React from 'react';
import { Bell, Search, User } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { mockUsers, mockNotifications } from '../../data/mockData';

interface HeaderProps {
  title: string;
  children?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({ title, children }) => {
  const currentUser = mockUsers[0]; // For demo purposes
  const unreadNotifications = mockNotifications.filter(n => !n.read).length;

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-4">
        {children}
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>
      </div>
    </header>
  );
};