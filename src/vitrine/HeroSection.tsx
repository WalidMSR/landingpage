import React, { useEffect, useRef } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import './HeroSection.css';
import picture from "../assets/HERO-SECTION.jpeg";




const HeroSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const elementsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const handleScroll = () => {
      if (sectionRef.current) {
        const { top } = sectionRef.current.getBoundingClientRect();
        const isVisible = top < window.innerHeight * 0.75;
        
        if (isVisible) {
          sectionRef.current.classList.add('visible');
        }
      }
    };

    // Initialize the floating animation for the UI elements
    elementsRef.current.forEach((element, index) => {
      if (element) {
        element.style.animationDelay = `${index * 0.2}s`;
      }
    });

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check visibility on mount
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <section id="home" className="hero-section fade-in" ref={sectionRef}>
      <div className="container hero-container">
        <div className="hero-content">
          <h1>OrthoCabinet</h1>
          <h2>La liberté de soigner, sans les contraintes administratives</h2>
          <p>
            Gérez votre cabinet simplement et gagnez du temps pour vos patients.
          </p>
          <div className="hero-buttons">
            <a href="#features" className="btn btn-primary bg-primary-900">
              Découvrir nos fonctionnalités
              <ArrowRight size={16} />
            </a>
            <a href="#contact" className="btn btn-secondary text-primary-900 border-primary-900">Essayer gratuitement</a>
          </div>
          <div className="mt-6 flex items-center justify-center md:justify-start gap-2 text-sm text-gray-600">
              <ShieldCheck className="h-5 w-5 text-green-600" />
              <span>Conforme RGPD et normes médicales</span>
            </div>
        </div>
        
        <div className="hero-image-container">
          <div className="dashboard-image">
            <img src={picture}  alt="Dashboard" />
          </div>
          
          <div className="floating-elements">
            <div 
              className="floating-element element-1" 
              ref={el => elementsRef.current[0] = el}
            >
              <div className="element-icon">📂</div>
              <div className="element-text">Dossiers</div>
            </div>
            
            <div 
              className="floating-element element-2"
              ref={el => elementsRef.current[1] = el}
            >
              <div className="element-icon">📝</div>
              <div className="element-text">Rapports</div>
            </div>
            
            <div 
              className="floating-element element-3"
              ref={el => elementsRef.current[2] = el}
            >
              <div className="element-icon">🗓️</div>
              <div className="element-text">Rendez-vous</div>
            </div>
            
            <div 
              className="floating-element element-4"
              ref={el => elementsRef.current[3] = el}
            >
              <div className="element-icon">💳</div>
              <div className="element-text">Facturation</div>
            </div>

            <div 
              className="floating-element element-5"
              ref={el => elementsRef.current[3] = el}
            >
              <div className="element-icon">📈</div>
              <div className="element-text">Bilan du cabinet</div>
            </div>


            <div 
              className="floating-element element-6"
              ref={el => elementsRef.current[4] = el}
            >
              <div className="element-icon">🤖</div>
              <div className="element-text">Assistant ia</div>
            </div>

            
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;