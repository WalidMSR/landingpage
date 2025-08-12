import React, { useState, useEffect, useRef, forwardRef } from 'react';
import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';

import Navbar from './vitrine/Navbar';
import HeroSection from './vitrine/HeroSection';
import FeatureSection from './vitrine/FeatureSection';
import AboutSection from './vitrine/AboutSection';
import TrainingSection from './vitrine/TrainingSection';
import ValuesSection from './vitrine/ValuesSection';
import Pricing from './vitrine/Pricing';
// import CallToAction from './components/CallToAction';
import ContactSection from './vitrine/ContactSection';
import Footer from './vitrine/Footer';

import { Login } from './vitrine/Authentification/Login';
import RegisterForm from './vitrine/Authentification/RegisterForm';


import './App.css';
//import { DashboardLayout } from './dashbord/src/pages/DashboardLayout'; // Corrected relative path to DashboardLayout
import Patients from './dashboard/pages/Patients/Patients'; // Import the Patients component
import DashboardApp from './dashboard/App'; // Import the DashboardApp component
import { PatientsList } from './dashboard/pages/Records/PatientsList';
import { EvaluationReports } from './dashboard/pages/Evaluations/EvaluationReports';
import {AppointmentsCalendar} from './dashboard/pages/Appointments/AppointmentsCalendar';
import { Messages } from './dashboard/pages/Messages';
import { Chatbot } from './dashboard/pages/Chatbots/Chatbot';
import { Users } from './dashboard/pages/Users/Users';
import { AddPatient } from './dashboard/pages/Patients/AddPatient';
import AddPatientList from './dashboard/pages/Records/AddPatientList';
import  Billing  from './dashboard/pages/Billing/Billing';


// Wrapper Navbar pour gérer le fond dynamique et outlet des routes enfants
function NavbarWrapper({ isBgVisible }: { isBgVisible: boolean }) {
  return (
    <>
      <Navbar isBgVisible={isBgVisible} />
      <Outlet />
    </>
  );
}

function App() {
  const [isNavBgRequired, setIsNavBgRequired] = useState(false);

  // Refs pour sections sombres (pour changer le fond navbar)
  const valuesSectionRef = useRef<HTMLDivElement>(null);
  const callToActionRef = useRef<HTMLDivElement>(null);
  
  // Ajout du useEffect pour définir la langue
  useEffect(() => {
    document.documentElement.lang = 'fr'; // 👈 Force le format 24h
  }, []);
  
  useEffect(() => {
    const handleScroll = () => {
      const navbarHeight = 80;
      let needsBg = false;

      const darkSections = [valuesSectionRef.current, callToActionRef.current];

      for (const section of darkSections) {
        if (section) {
          const { top, bottom } = section.getBoundingClientRect();
          if (top < navbarHeight && bottom > navbarHeight) {
            needsBg = true;
            break;
          }
        }
      }

      setIsNavBgRequired(needsBg);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Composant interne qui regroupe toutes les sections pour la page d'accueil
  const HomePage = forwardRef((props, ref) => (
    <>
      <HeroSection />
      <FeatureSection />
      <AboutSection />
      <TrainingSection />
      {/* Passe les refs aux sections */}
      <ValuesSection ref={valuesSectionRef} />
      <Pricing />
      {/* <CallToAction ref={callToActionRef} /> */}
      <ContactSection />
      <Footer />
    </>
  ));

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<NavbarWrapper isBgVisible={isNavBgRequired} />}>
          {/* Route principale qui affiche toutes les sections */}
          <Route path="/" element={<HomePage />} />

          {/* Routes d'authentification */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<RegisterForm />} />

          {/* Route fallback */}
          <Route path="*" element={<HomePage />} />
        </Route>
        <Route path="/dashboard/*" element={<DashboardApp />}>
        
          <Route index element={<DashboardApp />} /> 
          { /* cards of patients */}
          <Route path="patients" element={<Patients />} />
          <Route path="patients/add" element={<AddPatient />} />
          { /* medical records */}
          <Route path="patients-list" element={<PatientsList />} />
          <Route path="patients-list/add" element={<AddPatientList />} />
          {/* Rapports d'évaluation */}
          <Route path="reports/evaluation" element={<EvaluationReports />} />
          <Route path="reports/evaluation/add" element={<EvaluationReports />} />
          { /* reports */}

          {/* Rendez-vous */}
          <Route path="appointments" element={<AppointmentsCalendar />} />

          
          <Route path="billing" element={<Billing />} />
          <Route path="messages" element={<Messages />} />
          <Route path="chatbot" element={<Chatbot />} />
          <Route path="users" element={<Users />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
          {/* ... etc ... */}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
