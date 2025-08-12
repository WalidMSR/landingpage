import React from 'react';
import { Users, Calendar, FileText } from 'lucide-react';
import { StatCard } from '../../components/dashboard/StatCard';
import { RecentAppointments } from '../../components/dashboard/RecentAppointments';
import { TaskList } from '../../components/dashboard/TaskList';
import { RecentReports } from '../../components/dashboard/RecentReports';
import { mockStats } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <p className="text-xl text-gray-600">
          Bonjour {user.role === 'admin' ? 'Dr.' : ''} {user.lastName} {user.firstName}
        </p>
        <h2 className="text-3xl font-bold text-gray-900">Tableau de bord</h2>
      </div>
      
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <StatCard 
          title="Patients actifs"
          value={mockStats.patients.active}
          icon={<Users size={28} />}
          change={{ value: 5, isPositive: true }}
          helperText={`${mockStats.patients.new} nouveaux ce mois-ci`}
        />
        
        <StatCard 
          title="Rendez-vous aujourd'hui"
          value={mockStats.appointments.today}
          icon={<Calendar size={28} />}
          helperText={`${mockStats.appointments.thisWeek} cette semaine`}
        />
        
        <StatCard 
          title="Rapports en attente"
          value="4"
          icon={<FileText size={28} />}
          change={{ value: 2, isPositive: false }}
          helperText="Dernière mise à jour il y a 2h"
        />
      </div>
      
      {/* Appointments & Tasks */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        <div className="xl:col-span-3">
          <RecentAppointments />
        </div>
        <div className="xl:col-span-1">
          <TaskList />
        </div>
      </div>
      
      {/* Reports Section */}
      <div>
        <RecentReports />
      </div>
    </div>
  );
};


// import React from 'react';
// import { Users, Calendar, FileText } from 'lucide-react';
// import { StatCard } from '../components/dashboard/StatCard';
// import { RecentAppointments } from '../components/dashboard/RecentAppointments';
// import { TaskList } from '../components/dashboard/TaskList';
// import { RecentReports } from '../components/dashboard/RecentReports';
// import { mockStats, mockUsers } from '../data/mockData';

// export const Dashboard: React.FC = () => {
//   const currentUser = mockUsers[0]; // For demo purposes

//   return (
//     <div className="space-y-6">
//       <div className="space-y-2">
//         <p className="text-lg text-gray-600">
//           Bonjour {currentUser.role === 'admin' ? 'Dr.' : ''} {currentUser.lastName} {currentUser.firstName}
//         </p>
//         <h2 className="text-2xl font-bold text-gray-900">Tableau de bord</h2>
//       </div>
      
//       {/* Stats Overview */}
//       <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//         <StatCard 
//           title="Patients actifs"
//           value={mockStats.patients.active}
//           icon={<Users size={24} />}
//           change={{ value: 5, isPositive: true }}
//           helperText={`${mockStats.patients.new} nouveaux ce mois-ci`}
//         />
        
//         <StatCard 
//           title="Rendez-vous aujourd'hui"
//           value={mockStats.appointments.today}
//           icon={<Calendar size={24} />}
//           helperText={`${mockStats.appointments.thisWeek} cette semaine`}
//         />
        
//         <StatCard 
//           title="Rapports en attente"
//           value="4"
//           icon={<FileText size={24} />}
//           change={{ value: 2, isPositive: false }}
//           helperText="Dernière mise à jour il y a 2h"
//         />
//       </div>
      
//       {/* Appointments & Tasks */}
//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//         <div className="lg:col-span-2">
//           <RecentAppointments />
//         </div>
//         <div>
//           <TaskList />
//         </div>
//       </div>
      
//       {/* Recent Reports */}
//       <div>
//         <RecentReports />
//       </div>
//     </div>
//   );
// };