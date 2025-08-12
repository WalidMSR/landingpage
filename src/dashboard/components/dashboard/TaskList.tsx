import React from 'react';
import { CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { Card } from '../ui-ortho/Card';
import { Button } from '../ui-ortho/Button';
import { mockTasks } from '../../data/mockData';

export const TaskList: React.FC = () => {
  const sortedTasks = [...mockTasks].sort((a, b) => {
    // Sort by priority first
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    
    // Then by due date
    if (a.dueDate && b.dueDate) {
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    
    return 0;
  });

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high':
        return <AlertCircle size={16} className="text-red-500" />;
      case 'medium':
        return <Clock size={16} className="text-yellow-500" />;
      case 'low':
        return <CheckCircle size={16} className="text-green-500" />;
      default:
        return null;
    }
  };

  const formatDueDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
  };

  return (
    <Card 
      title="Tâches à faire" 
      subtitle="Gérez vos tâches prioritaires"
      footer={
        <div className="flex justify-end">
          <Button 
            variant="outline" 
            size="sm"
          >
            Voir toutes les tâches
          </Button>
        </div>
      }
    >
      <ul className="divide-y divide-gray-200">
        {sortedTasks.map((task) => (
          <li key={task.id} className="py-3">
            <div className="flex items-start">
              <div className="flex-shrink-0 pt-1">
                {getPriorityIcon(task.priority)}
              </div>
              <div className="ml-3 flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900">{task.title}</p>
                  {task.dueDate && (
                    <p className="text-xs text-gray-500">
                      Échéance: {formatDueDate(task.dueDate)}
                    </p>
                  )}
                </div>
                {task.description && (
                  <p className="mt-1 text-sm text-gray-500">{task.description}</p>
                )}
              </div>
              <div className="ml-3 flex-shrink-0">
                <Button 
                  variant="ghost" 
                  size="sm"
                  icon={<CheckCircle size={16} />}
                >
                  <span className="sr-only">Marquer comme terminé</span>
                </Button>
              </div>
            </div>
          </li>
        ))}
        
        {sortedTasks.length === 0 && (
          <li className="py-8 text-center">
            <p className="text-gray-500">Aucune tâche en attente</p>
          </li>
        )}
      </ul>
    </Card>
  );
};