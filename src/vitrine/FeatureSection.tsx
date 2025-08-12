import React, { useEffect, useRef } from 'react';
// J'ai mis à jour les icônes pour qu'elles correspondent à chaque fonctionnalité
import { FileText, Calendar, User, Bot, FileCheck, CreditCard, Users, PieChart, ClipboardList } from 'lucide-react'; 
// On importe le fichier CSS externe car le style en dépend
import './FeatureSection.css'; 

const FeatureCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  index: number;
}> = ({ icon, title, description, index }) => {
  
  const cardRef = useRef<HTMLDivElement>(null);

  // La logique d'animation reste la même
  let animationDirectionClass = '';
  if (index % 3 === 0) { animationDirectionClass = 'from-left'; }
  else if (index % 3 === 1) { animationDirectionClass = 'from-bottom'; }
  else { animationDirectionClass = 'from-right'; }

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          setTimeout(() => {
            cardRef.current?.classList.add('visible');
          }, (index % 3) * 150);
        } else {
          cardRef.current?.classList.remove('visible');
        }
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) observer.observe(cardRef.current);
    return () => {
      if (cardRef.current) observer.unobserve(cardRef.current);
    };
  }, [index]);

  return (
    // On utilise les classes CSS de votre ancien fichier
    <div 
      ref={cardRef}
      className={`feature-card ${animationDirectionClass}`}
    >
      <div className="feature-icon">{icon}</div>
      <h3 className="feature-title">{title}</h3>
      <p className="feature-description">{description}</p>
    </div>
  );
};


const FeatureSection: React.FC = () => {
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // La logique d'animation de l'en-tête reste la même
    const headerObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          entry.target.classList.add('header-visible');
        } else {
          entry.target.classList.remove('header-visible');
        }
      },
      { threshold: 0.2 }
    );

    if (headerRef.current) headerObserver.observe(headerRef.current);
    return () => {
      if (headerRef.current) headerObserver.unobserve(headerRef.current);
    };
  }, []);
  
  // ===================================
  // === LISTE MISE À JOUR AVEC 9 CARTES ===
  // ===================================
  const features = [

  {
    icon: <FileText size={36} />,
    title: "Dossiers médicaux automatisés",
    description: "Rédiger, générer, modifier, télécharger en PDF et envoyer par mail des dossiers médicaux personnalisés pour chaque patient en un clic."
  },
  {
    icon: <FileCheck size={36} />,
    title: "Rapports intelligents",
    description: "Générer, modifier, télécharger en PDF et envoyer par mail vos évaluations et rapports après chaque séance pour gagner un temps précieux."
  },
  {
    icon: <Calendar size={36} />,
    title: "Gestion des rendez-vous",
    description: "Simplifier la prise, la confirmation et les rappels de rendez-vous avec notre système intuitif."
  },
  {
    icon: <CreditCard size={36} />,
    title: "Facturation et bilan",
    description: "Générer vos factures, suivre les paiements et obtenir un bilan financier complet de votre activité en quelques clics."
  },
  {
    icon: <Bot size={36} />,
    title: "Chatbot IA",
    description: "Bénéficier d’un assistant IA disponible 24/7 pour répondre aux questions fréquentes et guider vos traitements."
  },
  {
    icon: <User size={36} />,
    title: "Gestion des utilisateurs",
    description: "Créer plusieurs utilisateurs avec des rôles distincts pour une gestion optimale de votre cabinet."
  }



    /*{
      icon: <PieChart size={36} />,
      title: "Statistiques avancées",
      description: "Analysez les données de votre cabinet pour optimiser votre organisation et suivre vos indicateurs de performance."
    }
    {
      icon: <ClipboardList size={36} />,
      title: "Modèles de documents",
      description: "Utilisez notre bibliothèque de modèles personnalisables pour vos bilans, rapports et communications."
    }, */
    
  ];

  return (
    <section id="features" className="py-16 bg-gray-50 overflow-x-hidden">
      <div className="container mx-auto px-4 md:px-6">
        <div ref={headerRef} className="header-anim-group text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-[#0d47a1] mb-4">Les fonctionnalités qui transforment votre quotidien</h2>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            Simplifiez la gestion, gagnez du temps, concentrez-vous sur vos patients
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature, index) => (
            <FeatureCard 
              key={index}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureSection;