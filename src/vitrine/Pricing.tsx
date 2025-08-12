import React, { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';

const plans = [
  {
    name: "Essentiel",
    price: " 2590 ",
    features: [
      "Générer, modifier, supprimer des documents",
      "Télécharger des documents en pdf",
      "Envoyer des documents par mail",
      "Gestion des rendez-vous",
      "Facturation simple",
      "Gestion des utilisateurs",
    ],
    cta: "Essai gratuit 30 jours",
    highlight: false
  },
  {
    name: "Pro",
    price: "2990",
    features: [
      "Toutes les fonctionnalités Essentiel",
      "Personlaiser vos rapports et lettres. ",
      "bilan du cabinet automatisé",
    ],
    cta: "Essai gratuit 30 jours",
    highlight: true
  },
  {
    name: "Premium",
    price: "3 990",
    features: [
      "Toutes les fonctionnalités Pro",
      "Statistiques avancées",
      "Assisatant IA",
      "Support dédié"
    ],
    cta: "A venir ...",
    highlight: false
  }
];

const Pricing: React.FC = () => {
  // Refs pour les éléments à animer
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const createObserver = (callback: (entry: IntersectionObserverEntry) => void) => {
      return new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          callback(entry);
        });
      }, { threshold: 0.1 });
    };

    // Observer pour l'en-tête
    const headerObserver = createObserver(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      } else {
        entry.target.classList.remove('visible');
      }
    });
    
    if (headerRef.current) {
      headerObserver.observe(headerRef.current);
    }

    // Observer pour les cartes
    const cardObserver = createObserver(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      } else {
        entry.target.classList.remove('visible');
      }
    });
    
    cardsRef.current.forEach(card => {
      if (card) {
        cardObserver.observe(card);
      }
    });

    return () => {
      if (headerRef.current) headerObserver.unobserve(headerRef.current);
      cardsRef.current.forEach(card => {
        if (card) cardObserver.unobserve(card);
      });
    };
  }, []);

  return (
    <section id="pricing" className="py-16 bg-white overflow-x-hidden">
      <div className="container mx-auto px-4 md:px-6">
        
        <div ref={headerRef} className="animated-header text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-[#0d47a1] mb-4">
            Une solution tarifaire qui vous comprend
          </h2>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            Pour simplifier votre quotidien d’orthophoniste
          </p>
        </div>
        
        <div className="flex flex-wrap justify-between gap-6 max-w-7xl mx-auto">
          {plans.map((plan, index) => {
            // Détermine la direction de l'animation en fonction de la colonne
            let animationDirectionClass = '';
            if (index % 3 === 0) { // Colonne de gauche
              animationDirectionClass = 'translate-x-[-50px]';
            } else if (index % 3 === 1) { // Colonne du milieu
              animationDirectionClass = 'translate-y-[50px]';
            } else { // Colonne de droite
              animationDirectionClass = 'translate-x-[50px]';
            }

            return (
              <div 
                key={index}
                ref={el => cardsRef.current[index] = el}
                className={`pricing-card opacity-0 transform transition-all duration-1000 rounded-xl p-6 flex flex-col basis-full sm:basis-[calc(33.333%-1.5rem)] max-w-[320px] ${
                  plan.highlight 
                    ? 'bg-primary-50 border-2 border-primary-500 shadow-xl relative' 
                    : 'bg-white border border-gray-200 shadow-md'
                } ${animationDirectionClass}`}
                style={{ transitionDelay: `${index * 200}ms` }}
              >
                {plan.highlight && (
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-primary-600 text-white text-sm py-1 px-4 rounded-full font-medium">
                    Recommandé
                  </div>
                )}
                
                <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-gray-900">{plan.price} DA</span>
                  <span className="text-gray-700"> / mois</span>
                </div>
                <ul className="mb-6 space-y-3 flex-grow">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start">
                      <Check className="h-5 w-5 text-green-500 mr-2 shrink-0 mt-0.5" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
                <button className={`w-full py-3 rounded-md font-medium transition-colors ${
                  plan.highlight 
                    ? 'bg-primary-600 hover:bg-primary-700 text-white' 
                    : 'bg-white hover:bg-gray-50 text-primary-600 border border-primary-200'
                }`}>
                  {plan.cta}
                </button>
              </div>
            );
          })}
        </div>
        
        {/* <div className="mt-12 text-center">
          <p className="text-gray-700">
            Besoin de Plus d'information ?
            <a href="#contact" className="text-primary-600 font-medium ml-1 hover:underline">
              Contactez-nous
            </a>
          </p>
        </div> */}
      </div>
    </section>
  );
};

export default Pricing;