import React from 'react';
import { FileText, Download, Send } from 'lucide-react';
import { Card } from '../ui-ortho/Card';
import { Table, TableHead, TableBody, TableRow, TableCell } from '../ui-ortho/Table';
import { Badge } from '../ui-ortho/Badge';
import { Button } from '../ui-ortho/Button';
import { mockReports, mockPatients, mockUsers } from '../../data/mockData';

export const RecentReports: React.FC = () => {
  // Sort reports by date (newest first)
  const sortedReports = [...mockReports]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5); // Limit to 5 reports

  // Get patient and creator data for each report
  const reportsWithData = sortedReports.map(report => {
    const patient = mockPatients.find(p => p.id === report.patientId);
    const creator = mockUsers.find(u => u.id === report.createdBy);
    return { ...report, patient, creator };
  });

  const getReportTypeBadge = (type: string) => {
    switch (type) {
      case 'session':
        return <Badge variant="primary">Séance</Badge>;
      case 'evaluation':
        return <Badge variant="secondary">Évaluation</Badge>;
      default:
        return <Badge>Autre</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="warning">Brouillon</Badge>;
      case 'completed':
        return <Badge variant="success">Finalisé</Badge>;
      default:
        return <Badge>Inconnu</Badge>;
    }
  };

  return (
    <Card 
      title="Rapports récents" 
      subtitle="Consultez et gérez vos derniers rapports"
      footer={
        <div className="flex justify-end">
          <Button 
            variant="outline" 
            size="sm"
            icon={<FileText size={16} />}
          >
            Voir tous les rapports
          </Button>
        </div>
      }
    >
      <Table>
        <TableHead>
          <TableRow>
            <TableCell isHeader>Patient</TableCell>
            <TableCell isHeader>Date</TableCell>
            <TableCell isHeader>Type</TableCell>
            <TableCell isHeader>Statut</TableCell>
            <TableCell isHeader align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {reportsWithData.map((report) => (
            <TableRow key={report.id} isClickable>
              <TableCell className="font-medium text-gray-900">
                {report.patient?.firstName} {report.patient?.lastName}
              </TableCell>
              <TableCell>
                {new Date(report.date).toLocaleDateString('fr-FR', { 
                  day: '2-digit', 
                  month: '2-digit',
                  year: 'numeric' 
                })}
              </TableCell>
              <TableCell>{getReportTypeBadge(report.type)}</TableCell>
              <TableCell>{getStatusBadge(report.status)}</TableCell>
              <TableCell align="right">
                <div className="flex items-center justify-end space-x-2">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    icon={<Send size={16} />}
                  >
                    <span className="sr-only">Envoyer</span>
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    icon={<Download size={16} />}
                  >
                    <span className="sr-only">Télécharger</span>
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
          
          {reportsWithData.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-8">
                <p className="text-gray-500">Aucun rapport récent</p>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  );
};