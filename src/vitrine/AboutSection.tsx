import React, { useEffect, useRef } from 'react';
// J'ai ajouté l'icône "Check"
import { Code, Brain, Shield, Check } from 'lucide-react'; 
import './AboutSection.css';
import appImage from '../assets/photo_histoire.png';

const AboutSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          entry.target.classList.add('section-visible');
        } else {
          entry.target.classList.remove('section-visible');
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => {
      if (sectionRef.current) observer.unobserve(sectionRef.current);
    };
  }, []);

  return (
    // <section id="about" className="about-section py-16" ref={sectionRef}>
    //   <div className="container  mx-auto px-4 md:px-6">
    //     <h2 className="section-title animated-item from-top">Pourquoi Orthocabinet ? </h2>
    //     <p className="section-subtitle animated-item from-top" style={{ transitionDelay: '150ms' }}>
    //       Orthocabinet simplifie la gestion administrative pour que les orthophonistes puissent mieux accompagner leurs patients.
    //     </p>
    //     <div className="about-content">
    //       {/* <div className="about-image animated-item from-left">
    //         <img 
    //           src="https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" 
    //           alt="Orthocabinet Application" 
    //         />
    //       </div> */}

    //         <div className="relative w-full max-w-md h-80 mx-auto">
    //       {/* Image en haut à gauche */}
    //       <img 
    //         src="https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=800" 
    //         alt="Orthocabinet App 1" 
    //         className="absolute bottom-0 right-0 w-3/4 rounded-xl shadow-md z-0 transform "
    //       />

    //       {/* Image en bas à droite */}
    //       <img 
    //         src="https://images.pexels.com/photos/8460035/pexels-photo-8460035.jpeg?auto=compress&cs=tinysrgb&w=800" 
    //         alt="Orthocabinet App 2" 
    //         className="absolute bottom-0 left-[10%] w-2/4 rounded-xl shadow-lg z-10 transform "
    //       />
    //     </div>
          
    //       <div className="about-text">
    //         <div className="about-story">
    //           <h3 className="animated-item from-left" style={{ transitionDelay: '100ms' }}>
    //             Notre histoire
    //           </h3>
    //           <p className="animated-item from-right" style={{ transitionDelay: '200ms' }}>
    //             Orthocabinet est né d’un constat simple : <br />
    //             <span className="pl-2 font-semibold">
    //               "Les orthophonistes passent trop de temps sur des tâches administratives au détriment de leurs patients."
    //             </span>
    //             <br />
    //             Face à cette réalité, nous avons réuni une équipe de développeurs passionnés et collaboré avec des professionnels de santé pour créer une solution unique.
    //             <br />
    //             <span className="block mt-2 text-lg font-bold italic text-primary">
    //               Moins de paperasse, plus de soins.
    //             </span>
    //           </p>
    //         </div>
            
    //         <div className="about-tech">
    //           <h3 className="animated-item from-left" style={{transitionDelay: '300ms'}}>Technologies utilisées</h3>
    //           <div className="tech-list">
    //             <div className="tech-item animated-item from-left" style={{transitionDelay: '400ms'}}>
    //               <Brain size={24} />
    //               <span>Intelligence Artificielle</span>
    //             </div>
    //             <div className="tech-item animated-item from-bottom" style={{transitionDelay: '500ms'}}>
    //               <Code size={24} />
    //               <span>Django Framework</span>
    //             </div>
    //             <div className="tech-item animated-item from-right" style={{transitionDelay: '600ms'}}>
    //               <Shield size={24} />
    //               <span>Sécurité avancée</span>
    //             </div>
    //           </div>
    //         </div>
            
    //         {/* ======================================= */}
    //         {/* === SECTION CORRIGÉE ET AMÉLIORÉE === */}
    //         {/* ======================================= */}
    //         <div className="about-problem">
    //           <h3 className="animated-item from-left" style={{transitionDelay: '700ms'}}>Problématiques résolues</h3>
    //           <ul>
    //             <li className="animated-item from-right" style={{ transitionDelay: '800ms' }}>
    //               <Check className="check-icon" />
    //               <span>Réduction de 60 % du temps consacré aux tâches administratives</span>
    //             </li>
    //             <li className="animated-item from-left" style={{ transitionDelay: '900ms' }}>
    //               <Check className="check-icon" />
    //               <span>Amélioration de la communication avec les familles</span>
    //             </li>
    //             <li className="animated-item from-right" style={{ transitionDelay: '1000ms' }}>
    //               <Check className="check-icon" />
    //               <span>Centralisation de toutes les informations patients</span>
    //             </li>
    //             <li className="animated-item from-left" style={{ transitionDelay: '1100ms' }}>
    //               <Check className="check-icon" />
    //               <span>Collaboration plus simple, efficace et fluide avec d'autres praticiens</span>
    //             </li>
    //             <li className="animated-item from-right" style={{ transitionDelay: '1200ms' }}>
    //               <Check className="check-icon" />
    //               <span>Gérez votre cabinet de n'importe où et depuis n'importe quel appareil : un navigateur web et une connexion internet suffisent</span>
    //             </li>
    //           </ul>
    //         </div>
    //       </div>
    //     </div>
    //   </div>
    // </section>
    <section id="about" className="about-section py-16" ref={sectionRef}>
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-[#0d47a1] mb-4">Pourquoi Orthocabinet ?</h2>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto" style={{ transitionDelay: '150ms' }}>
            Moins de paperasse, plus de temps pour vos patients.
          </p>
        </div>
        <div className="about-content">
          
          {/* Images */}
          <div className="relative w-full max-w-md h-[400px] mx-auto">
            <img 
              src={appImage} 
              alt="Orthocabinet App" 
              className=" inset-0  w-full h-full object-cover rounded-xl shadow-md z-0"
            />
           
          </div>

          <div className="about-text">
            <div className="about-story">
              {/* Histoire */}
              <h3 className="animated-item from-left" style={{ transitionDelay: '100ms' }}>
                Notre histoire
              </h3>
              <p className="animated-item from-right" style={{ transitionDelay: '200ms' }}>
                Né pour libérer les orthophonistes des tâches administratives et leur redonner du temps pour soigner.
              </p>
            </div>
            {/* Problématiques résolues */}
            <div className="about-problem">
            
              <h3 className="animated-item from-left" style={{ transitionDelay: '300ms' }}>
                Ce que nous résolvons
              </h3>
              <ul>
                <li className="animated-item from-right" style={{ transitionDelay: '400ms' }}>
                  <Check className="check-icon" /> 
                  <span>-60 % de temps administratif</span>
                </li>
                <li className="animated-item from-right" style={{ transitionDelay: '500ms' }}>
                  <Check className="check-icon" /> 
                  Communication plus fluide avec les familles
                </li>
                <li className="animated-item from-right" style={{ transitionDelay: '600ms' }}>
                  <Check className="check-icon" /> 
                  Dossiers patients centralisés
                </li>
                <li className="animated-item from-right" style={{ transitionDelay: '700ms' }}>
                  <Check className="check-icon" /> 
                  Collaboration simplifiée entre praticiens
                </li>
                <li className="animated-item from-right" style={{ transitionDelay: '800ms' }}>
                  <Check className="check-icon" /> 
                  Accessible partout via navigateur
                </li>
              </ul>
            </div>

          </div>
        </div>
      </div>
    </section>

  );
};

export default AboutSection;