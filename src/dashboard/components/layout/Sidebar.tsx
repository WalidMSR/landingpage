import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Users, FileText, Calendar, CreditCard, 
  FileSliders, Bot, User, Home, 
  LogOut, X, UserCircle, Menu
} from 'lucide-react';
import { Avatar } from '../ui-ortho/Avatar';
import { useAuth } from '../../context/AuthContext';
import LogoImage from '../../../assets/LOGO6ORTHOCABINET.png';

interface SidebarProps {
  isMobile: boolean;
  isOpen: boolean;
  toggleSidebar: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isMobile,
  isOpen,
  toggleSidebar
}) => {
  const { user, logout, hasAccess } = useAuth();
  const [isTablet, setIsTablet] = useState(false);
  const [showFullSidebar, setShowFullSidebar] = useState(false);

  // Détection du mode tablette
  useEffect(() => {
    const checkScreenSize = () => {
      setIsTablet(window.innerWidth < 1024 && window.innerWidth >= 640);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);


  const allNavItems = [
    { name: 'Tableau de bord', path: '/dashboard', icon: <Home size={20} />, key: 'dashboard' },
    { name: 'Patients', path: '/dashboard/patients', icon: <UserCircle size={20} />, key: 'patients' },
    { name: 'Dossiers médicaux', path: '/dashboard/patients-list', icon: <Users size={20} />, key: 'patients-list' },
    { name: 'Évaluations', path: '/dashboard/evaluation', icon: <FileSliders size={20} />, key: 'evaluation-reports' },
    { name: 'Rapports', path: '/dashboard/reports', icon: <FileText size={20} />, key: 'reports' },
    { name: 'Rendez-vous', path: '/dashboard/appointments', icon: <Calendar size={20} />, key: 'appointments' },
    { name: 'Facturation', path: '/dashboard/billing', icon: <CreditCard size={20} />, key: 'billing' },
    { name: 'Assistant IA', path: '/dashboard/chatbot', icon: <Bot size={20} />, key: 'chatbot' },
    { name: 'Utilisateurs', path: '/dashboard/users', icon: <User size={20} />, key: 'users' },
  ];

  const navItems = allNavItems.filter(item => hasAccess(item.key));

  const handleLogout = () => {
    logout();
  };

  const toggleFullSidebar = () => {
    setShowFullSidebar(!showFullSidebar);
  };

  if (!user) return null;

  // Mode mobile (< 640px) - comportement original
  if (isMobile) {
    return (
      <div
        className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out overflow-x-hidden shadow-xl
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="px-4 py-6 border-b border-gray-200 flex items-center justify-between">
            <div className="mx-auto">
              <img src={LogoImage} alt="OrthoCabinet Logo" className="h-8 w-auto mx-auto" />
            </div>
            <button onClick={toggleSidebar} className="text-gray-500 hover:text-gray-700">
              <X size={24} />
            </button>
          </div>

          {/* Profile Section */}
          <div className="px-4 py-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <Avatar
                src={user.avatar}
                alt={`${user.firstName} ${user.lastName}`}
                size="lg"
              />
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-semibold text-gray-900 truncate">
                  {user.firstName} {user.lastName}
                </h2>
                <p className="text-sm text-gray-500 capitalize">
                  {user.role === 'admin' ? 'Administrateur' :
                  user.role === 'chef_cabinet' ? 'Chef de Cabinet' :
                  user.role === 'orthophoniste' ? 'Orthophoniste' :
                  user.role === 'secretaire' ? 'Secrétaire' : 'Autre'}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 ml-1 py-6 overflow-y-auto">
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    end={item.path === '/dashboard'}
                    className={({ isActive }) =>
                      `
                      flex items-center px-4 py-3 text-md font-medium rounded-md transition-colors
                      hover:bg-blue-50 hover:text-blue-700 hover:border-r-2 hover:border-blue-700
                      ${isActive
                        ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                        : 'text-gray-700 hover:bg-gray-100'
                      }
                      `
                    }
                    onClick={toggleSidebar}
                  >
                    <span className="mr-3">{item.icon}</span>
                    {item.name}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Logout */}
          <div className="p-3 border-t border-gray-200">
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-2 text-md font-medium text-gray-700 rounded-md transition-colors"
            >
              <LogOut size={20} className="mr-3" />
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Mode tablette (640px - 1024px) - Version compacte avec icônes uniquement
  if (isTablet) {
    return (
      <>
        {/* Sidebar compacte */}
        <div className="relative ml-0 inset-y-0 left-0 z-40 w-16 bg-white border-r border-gray-200 overflow-hidden">
          <div className="h-full flex flex-col">
            {/* Menu burger */}
            <div className="p-4 border-b border-gray-200 flex items-center justify-center">
              <button
                onClick={toggleFullSidebar}
                className="text-gray-600 hover:text-blue-700 hover:bg-blue-50 rounded-md p-2 transition-colors"
              >
                <Menu size={20} />
              </button>
            </div>

            {/* Navigation avec icônes seulement */}
            <nav className="flex-1 py-4 overflow-y-auto">
              <ul className="space-y-2">
                {navItems.map((item) => (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      end={item.path === '/dashboard'}
                      className={({ isActive }) =>
                        `
                        flex items-center justify-center w-12 h-12 mx-auto rounded-md transition-colors
                        hover:bg-blue-50 hover:text-blue-700
                        ${isActive
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-600 hover:bg-gray-100'
                        }
                        `
                      }
                      title={item.name}
                    >
                      {item.icon}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Logout icon */}
            <div className="p-2 border-t border-gray-200">
              <button
                onClick={handleLogout}
                className="flex items-center justify-center w-12 h-12 mx-auto text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                title="Déconnexion"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Overlay pour la sidebar complète */}
        {showFullSidebar && (
          <div
            className="fixed inset-0 z-50 bg-gray-900 bg-opacity-50"
            onClick={() => setShowFullSidebar(false)}
          />
        )}

        {/* Sidebar complète en overlay */}
        <div
          className={`
            fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out overflow-x-hidden shadow-xl
            ${showFullSidebar ? 'translate-x-0' : '-translate-x-full'}
          `}
        >
          <div className="h-full flex flex-col">
            {/* Header avec logo et bouton fermer */}
            <div className="px-4 py-6 border-b border-gray-200 flex items-center justify-between">
              <div className="flex-1">
                <img src={LogoImage} alt="OrthoCabinet Logo" className="h-8 w-auto" />
              </div>
              <button
                onClick={() => setShowFullSidebar(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            {/* Profile Section */}
            <div className="px-4 py-4 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <Avatar
                  src={user.avatar}
                  alt={`${user.firstName} ${user.lastName}`}
                  size="lg"
                />
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg font-semibold text-gray-900 truncate">
                    {user.firstName} {user.lastName}
                  </h2>
                  <p className="text-sm text-gray-500 capitalize">
                    {user.role === 'admin' ? 'Administrateur' :
                    user.role === 'chef_cabinet' ? 'Chef de Cabinet' :
                    user.role === 'orthophoniste' ? 'Orthophoniste' :
                    user.role === 'secretaire' ? 'Secrétaire' : 'Autre'}
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 ml-1 py-6 overflow-y-auto">
              <ul className="space-y-1">
                {navItems.map((item) => (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      end={item.path === '/dashboard'}
                      className={({ isActive }) =>
                        `
                        flex items-center px-4 py-3 text-md font-medium rounded-md transition-colors
                        hover:bg-blue-50 hover:text-blue-700 hover:border-r-2 hover:border-blue-700
                        ${isActive
                          ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                          : 'text-gray-700 hover:bg-gray-100'
                        }
                        `
                      }
                      onClick={() => setShowFullSidebar(false)}
                    >
                      <span className="mr-3">{item.icon}</span>
                      {item.name}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Logout */}
            <div className="p-3 border-t border-gray-200">
              <button
                onClick={handleLogout}
                className="flex items-center w-full px-4 py-2 text-md font-medium text-gray-700 rounded-md transition-colors"
              >
                <LogOut size={20} className="mr-3" />
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Mode desktop (>= 1024px) - Version complète normale
  return (
    <div className="fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 overflow-x-hidden">
      <div className="h-full flex flex-col">
        {/* Logo */}
        <div className="px-4 py-6 border-b border-gray-200">
          <div className="mx-auto">
            <img src={LogoImage} alt="OrthoCabinet Logo" className="h-8 w-auto mx-auto" />
          </div>
        </div>

        {/* Profile Section */}
        <div className="px-4 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Avatar
              src={user.avatar}
              alt={`${user.firstName} ${user.lastName}`}
              size="lg"
            />
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-semibold text-gray-900 truncate">
                {user.firstName} {user.lastName}
              </h2>
              <p className="text-sm text-gray-500 capitalize">
                {user.role === 'admin' ? 'Administrateur' :
                user.role === 'chef_cabinet' ? 'Chef de Cabinet' :
                user.role === 'orthophoniste' ? 'Orthophoniste' :
                user.role === 'secretaire' ? 'Secrétaire' : 'Autre'}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 ml-1 py-6 overflow-y-auto">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.path === '/dashboard'}
                  className={({ isActive }) =>
                    `
                    flex items-center px-4 py-3 text-md font-medium rounded-md transition-colors
                    hover:bg-blue-50 hover:text-blue-700 hover:border-r-2 hover:border-blue-700
                    ${isActive
                      ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                    }
                    `
                  }
                >
                  <span className="mr-3">{item.icon}</span>
                  {item.name}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-4 py-2 text-md font-medium text-gray-700 rounded-md transition-colors"
          >
            <LogOut size={20} className="mr-3" />
            Déconnexion
          </button>
        </div>
      </div>
    </div>
  );
};


// import React from 'react';
// import { NavLink } from 'react-router-dom';
// import { 
//   Users, FileText, Calendar, CreditCard, 
//   MessageSquare, Bot, User, Home, 
//   LogOut, X, UserCircle,
//   FileCheck
// } from 'lucide-react';
// import { Avatar } from '../ui/Avatar';
// import { useAuth } from '../../context/AuthContext';
// import LogoImage from '../../../../assets/LOGO6ORTHOCABINET.png';

// interface SidebarProps {
//   isMobile: boolean;
//   isOpen: boolean;
//   toggleSidebar: () => void;
// }

// export const Sidebar: React.FC<SidebarProps> = ({
//   isMobile,
//   isOpen,
//   toggleSidebar
// }) => {
//   const { user, logout, hasAccess } = useAuth();

//   const allNavItems = [
//     { name: 'Tableau de bord', path: '/dashboard', icon: <Home size={20} />, key: 'dashboard' },
//     { name: 'Patients', path: '/dashboard/patients', icon: <UserCircle size={20} />, key: 'patients' },
//     { name: 'Dossiers médicaux', path: '/dashboard/patients-list', icon: <Users size={20} />, key: 'patients-list' },
//     //{ name: 'Evaluation', path: '/dashboard/evaluations', icon: <MessageSquare size={20} />, key: 'evaluations' },
//     { name: 'Evaluation', path: '/dashboard/evaluation', icon: <FileCheck size={20} />, key: 'evaluation-reports' },
//     { name: 'Rapports', path: '/dashboard/reports/', icon: <FileText size={20} />, key: 'reports' },
//     { name: 'Rendez-vous', path: '/dashboard/appointments', icon: <Calendar size={20} />, key: 'appointments' },
//     { name: 'Facturation', path: '/dashboard/billing', icon: <CreditCard size={20} />, key: 'billing' },
//     //{ name: 'Messagerie', path: '/dashboard/messages', icon: <MessageSquare size={20} />, key: 'messages' },
//     { name: 'Assistant IA', path: '/dashboard/chatbot', icon: <Bot size={20} />, key: 'chatbot' },
//     { name: 'Utilisateurs', path: '/dashboard/users', icon: <User size={20} />, key: 'users' },
//   ];

//   const navItems = allNavItems.filter(item => hasAccess(item.key));

//   const handleLogout = () => {
//     logout();
//   };

//   if (!user) return null;

//   return (
//     <div
//       className={`
//         fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out overflow-x-hidden
//         ${isMobile ? (isOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'}
//         ${isMobile ? 'shadow-xl' : ''}
//       `}
//     >
//       <div className="h-full flex flex-col">
//         {/* Logo */}
//         <div className="px-4 py-6 border-b border-gray-200 flex items-center justify-between">
//           <div className="mx-auto">
//             <img src={LogoImage} alt="OrthoCabinet Logo" className="h-8 w-auto mx-auto" />
//           </div>
//           {isMobile && (
//             <button onClick={toggleSidebar} className="text-gray-500 hover:text-gray-700">
//               <X size={24} />
//             </button>
//           )}
//         </div>

//         {/* Profile Section */}
//         <div className="px-4 py-4 border-b border-gray-200">
//           <div className="flex items-center space-x-3">
//             <Avatar
//               src={user.avatar}
//               alt={`${user.firstName} ${user.lastName}`}
//               size="lg"
//             />
//             <div className="flex-1 min-w-0">
//               <h2 className="text-lg font-semibold text-gray-900 truncate">
//                 {user.firstName} {user.lastName}
//               </h2>
//               <p className="text-sm text-gray-500 capitalize">
//                 {user.role === 'admin' ? 'Administrateur' :
//                 user.role === 'chef_cabinet' ? 'Chef de Cabinet' :
//                 user.role === 'orthophoniste' ? 'Orthophoniste' :
//                 user.role === 'secretaire' ? 'secretaire' : 'Autre'}
//               </p>


//             </div>
//           </div>
//         </div>

//         {/* Navigation */}
//         <nav className="flex-1 ml-1 py-6 overflow-y-auto">
//           <ul className="space-y-1">
//             {navItems.map((item) => (
//               <li key={item.path}>
//                 <NavLink
//                   to={item.path}
//                   className={ 
//                     `flex items-center px-4 py-3 text-md font-medium rounded-md transition-colors 
//                       hover:bg-blue-50 hover:text-blue-700 hover:border-r-2 hover:border-blue-700`
//                     // ${isActive
//                     //   ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
//                     //   : 'text-gray-700 hover:bg-gray-100'}`
//                   }
//                   onClick={isMobile ? toggleSidebar : undefined}
//                 >
//                   <span className="mr-3">{item.icon}</span>
//                   {item.name}
//                 </NavLink>
//               </li>
//             ))}
//           </ul>
//         </nav>

//         {/* Logout */}
//         <div className="p-3 border-t border-gray-200">
//           <button
//             onClick={handleLogout}
//             className="flex items-center w-full px-4 py-2 text-md font-medium text-gray-700 rounded-md 
//              transition-colors"
//           >
//             <LogOut size={20} className="mr-3" />
//             Déconnexion
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

