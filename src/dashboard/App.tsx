import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
// Liste des patients
import Patients from './pages/Patients/Patients';
import { AddPatient } from './pages/Patients/AddPatient';
import { PatientDetail } from './pages/Patients/PatientDetail';
// Liste des dossiers médicaux

import { PatientsList } from './pages/Records/PatientsList';
import AddPatientList from './pages/Records/AddPatientList';
import { DossierMedicalDetail } from './pages/Records/DossierMedicalDetail';
// Dashboard
import { Dashboard } from './pages/Dashboard/Dashboard';
// Rapports d'évaluation
import { EvaluationReports } from './pages/Evaluations/EvaluationReports';
import  EvaluationReportAdd   from './pages/Evaluations/AddEvaluationReport';
import {AddInitialEvaluation} from './pages/Evaluations/add-initial'; // Import de l'évaluation initiale
import { EvaluationReportDetail } from './pages/Evaluations/EvaluationReportDetail';

//import EvaluationReportAdd from './pages/Evaluations/AddEvaluationReport';

// Rapports de session
import { Reports } from './pages/Reports/Reports';

//added

import AddSessionReport from './pages/Reports/AddSessionReport';
import AddDiagnosticReport from './pages/Reports/AddDiagnosticReport';
import AddStandardReport from './pages/Reports/AddstandardReport';


// Calendrier des rendez-vous
import { AppointmentsCalendar } from './pages/Appointments/AppointmentsCalendar';
// messages
import { Messages } from './pages/Messages';
import { Chatbot } from './pages/Chatbots/Chatbot';
// Facturation
import Billing from './pages/Billing/Billing';
// Gestion des utilisateurs
import { Users } from './pages/Users/Users';


function DashboardApp() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route
          index
          element={
            <ProtectedRoute requiredAccess="dashboard">
              <Dashboard />
            </ProtectedRoute>
          }
        />
        {/* Routes protégées cards of patients*/}  
        
        <Route
          path="patients"
          element={
            <ProtectedRoute requiredAccess="patients">
              <Patients />
            </ProtectedRoute>
          }
        />
        <Route
          path="patients/add"
          element={
            <ProtectedRoute requiredAccess="patients">
              <AddPatient />
            </ProtectedRoute>
          }
        />
        <Route
          path="patients-list"
          element={
            <ProtectedRoute requiredAccess="patients-list">
              <PatientsList />
            </ProtectedRoute>
          }
        />
        <Route
          path="patients-list/:id"
          element={
            <ProtectedRoute requiredAccess="patients-list">
              <DossierMedicalDetail />
            </ProtectedRoute>
          }
        />
        { /* Route pour ajouter un patient à la liste */ }
        <Route
          path="patients-list/add"
          element={
            <ProtectedRoute requiredAccess="patients-list">
              <AddPatientList />
            </ProtectedRoute>
          }
        />
        {/* <Route
  path="patients-list/add/:id?"
  element={
    <ProtectedRoute requiredAccess="patients-list">
      <AddPatientList />
    </ProtectedRoute>
  }
/> */}

        { /* Routes protégées pour les rapports */ }
        <Route
          path="reports"
          element={
            <ProtectedRoute requiredAccess="reports">
              <Reports />
            </ProtectedRoute>
          }
        />
        {          /* Routes protégées pour les rapports d'évaluation */}
        <Route
          path="evaluation"
          element={
            <ProtectedRoute requiredAccess="evaluation-reports">
              <EvaluationReports />
            </ProtectedRoute>
          }
        />
        <Route
          path="evaluation/add-initial"
          element={
            <ProtectedRoute requiredAccess="evaluation-reports">
              <AddInitialEvaluation />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="reports/evaluation/add"
          element={
            <ProtectedRoute requiredAccess="evaluation-reports">
              <EvaluationReportAdd />
            </ProtectedRoute>
          }
        />
        <Route
          path="evaluation/report-detail"
          element={
            <ProtectedRoute requiredAccess="evaluation-reports">
              <EvaluationReportDetail />
            </ProtectedRoute>
          }
        />
        
                {          /* Routes protégées pour les rapports de session  66 Non utilisé */}


          <Route
            path="reports/session/add"
            element={
              <ProtectedRoute requiredAccess="reports">
                <AddSessionReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="reports/diagnostic/add"
            element={
              <ProtectedRoute requiredAccess="reports">
                <AddDiagnosticReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="reports/standard/add"
            element={
              <ProtectedRoute requiredAccess="reports">
                <AddStandardReport />
              </ProtectedRoute>
            }
          />

        {          /* Routes protégées pour les rendez-vous */}
        <Route
          path="appointments"
          element={
            <ProtectedRoute requiredAccess="appointments">
              <AppointmentsCalendar />
            </ProtectedRoute>
          }
        />
        { /* Routes protégées pour la facturation */}
        <Route
          path="billing"
          element={
            <ProtectedRoute requiredAccess="billing">
              <Billing />
            </ProtectedRoute>
          }
        />
        { /* Routes protégées pour les messages */}
        <Route
          path="messages"
          element={
            <ProtectedRoute requiredAccess="messages">
              <Messages />
            </ProtectedRoute>
          }
        />
        { /* Routes protégées pour le chatbot */}
        <Route
          path="chatbot"
          element={
            <ProtectedRoute requiredAccess="chatbot">
              <Chatbot />
            </ProtectedRoute>
          }
        />
        { /* Routes protégées pour la gestion des utilisateurs */}
        <Route
          path="users"
          element={
            <ProtectedRoute requiredAccess="users">
              <Users />
            </ProtectedRoute>
          }
        />

        <Route path="/patients/:id" element={<PatientDetail />} />

        {/* Redirection par défaut vers le dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default DashboardApp;
