import React from 'react';
import { BarChart2, Mail, MapPin, Phone, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';
import './Footer.css';
import logo from '../assets/TEST-W.png'; 
const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-company">
            <div className="footer-logo">
              {/* <BarChart2 size={32} />
              <span>Orthocabinet</span> */
              <img src={logo} alt="OrthoCabinet Logo" className="h-12 w-auto" />
              }
            </div>
            <p className="footer-description">
              La solution complète de gestion pour cabinets d'orthophonie, 
              conçue pour simplifier votre pratique quotidienne.
            </p>
            <div className="footer-socials">
              <a href="#" aria-label="Facebook">
                <Facebook size={20} />
              </a>
              <a href="#" aria-label="Twitter">
                <Twitter size={20} />
              </a>
              <a href="#" aria-label="Instagram">
                <Instagram size={20} />
              </a>
              <a href="#" aria-label="LinkedIn">
                <Linkedin size={20} />
              </a>
            </div>
          </div>
          
          <div className="footer-links">
            <div className="footer-links-column">
              <h3>Navigation</h3>
              <ul>
                <li><a href="#home">Accueil</a></li>
                <li><a href="#features">Fonctionnalités</a></li>
                <li><a href="#about">À propos</a></li>
                <li><a href="#values">Nos valeurs</a></li>
                <li><a href="#contact">Contact</a></li>
              </ul>
            </div>
            
            <div className="footer-links-column">
              <h3>Légal</h3>
              <ul>
                <li><a href="#">Conditions d'utilisation</a></li>
                <li><a href="#">Politique de confidentialité</a></li>
                <li><a href="#">Mentions légales</a></li>
                <li><a href="#">Conformité RGPD</a></li>
              </ul>
            </div>
            
            <div className="footer-links-column">
              <h3>Contact</h3>
              <div className="footer-contact-info">
                <div className="footer-contact-item">
                  <Phone size={16} />
                  <span>+33 1 23 45 67 89</span>
                </div>
                <div className="footer-contact-item">
                  <Mail size={16} />
                  <span>contact@orthocabinet.fr</span>
                </div>
                <div className="footer-contact-item">
                  <MapPin size={16} />
                  <span>123 Avenue de la République, 75011 Paris, France</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Orthocabinet. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;