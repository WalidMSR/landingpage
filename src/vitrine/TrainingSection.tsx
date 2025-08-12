import React, { useEffect, useRef } from 'react';
import { Briefcase, Users, CheckCircle, GraduationCap, Presentation as PresentationChart } from 'lucide-react';
import './TrainingSection.css';

interface TrainingCardProps {
  icon: React.ReactNode;
  title: string;
  // description: string;
  features: string[];
  index: number;
}

// const TrainingCard: React.FC<TrainingCardProps> = ({ icon, title, description, features, index }) => {
const TrainingCard: React.FC<TrainingCardProps> = ({ icon, title, features, index }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  // Logique d'animation pour les 3 cartes principales
  let animationClass = '';
  if (index === 1) { // Carte du milieu
    animationClass = 'from-bottom';
  } else { // Cartes 1 et 3
    animationClass = 'from-top';
  }

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, index * 100); 
        } else {
          entry.target.classList.remove('visible');
        }
      }, { threshold: 0.1 }
    );

    if (cardRef.current) observer.observe(cardRef.current);
    return () => {
      if (cardRef.current) observer.unobserve(cardRef.current);
    };
  }, [index]);

  return (
    <div className={`training-card animated-element ${animationClass}`} ref={cardRef}>
      <div className="training-card-header">
        <div className="training-icon">{icon}</div>
        <h4>{title}</h4>
      </div>
      {/* <p>{description}</p> */}
      <ul className="training-features">
        {features.map((feature, idx) => (
          <li key={idx}><CheckCircle size={16} /><span>{feature}</span></li>
        ))}
      </ul>
    </div>
  );
};


const TrainingSection: React.FC = () => {
  // Refs pour tous les éléments à animer
  const headerRef = useRef<HTMLDivElement>(null);
  const contentTitleRef = useRef<HTMLHeadingElement>(null);
  const contentP1Ref = useRef<HTMLParagraphElement>(null);
  const contentP2Ref = useRef<HTMLParagraphElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const featuredTitleRef = useRef<HTMLDivElement>(null);
  const trainingItemsRef = useRef<(HTMLDivElement | null)[]>([]);
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const createObserver = (callback: (entry: IntersectionObserverEntry) => void) => {
      return new IntersectionObserver((entries) => {
        entries.forEach(entry => callback(entry));
      }, { threshold: 0.1 });
    };

    const animate = (entry: IntersectionObserverEntry) => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
      else entry.target.classList.remove('visible');
    };

    const elementsToObserve = [headerRef, contentTitleRef, contentP1Ref, contentP2Ref, statsRef, imageRef, featuredTitleRef, ctaRef];
    const observers: IntersectionObserver[] = [];

    elementsToObserve.forEach(ref => {
      if (ref.current) {
        const observer = createObserver(animate);
        observer.observe(ref.current);
        observers.push(observer);
      }
    });

    const itemObserver = createObserver(animate);
    trainingItemsRef.current.forEach(item => {
      if (item) itemObserver.observe(item);
    });

    return () => {
      observers.forEach(observer => observer.disconnect());
      itemObserver.disconnect();
    };
  }, []);

  const trainingTypes = [
  { 
    icon: <PresentationChart size={28} className='text-[#0d47a1]' />, 
    title: "Proposer des formations", 
    // description: "Partagez votre expertise et contribuez à la montée en compétences de la communauté orthophonique.", 
    features: [
      "Création de contenu pédagogique personnalisé et interactif",
      "Gestion simplifiée des inscriptions et du suivi des participants",
      "Outils intégrés pour faciliter l’animation et l’évaluation des formations",
      "Rémunération attractive pour valoriser votre engagement et votre savoir-faire"
    ] 
  },
  // { 
  //   icon: <GraduationCap size={28} className='text-[#0d47a1]' />, 
  //   title: "Suivre des formations", 
  //   // description: "Accédez à un catalogue riche et varié, adapté à tous les niveaux, pour enrichir vos compétences.", 
  //   features: [
  //     "Formations certifiantes reconnues par les professionnels du secteur",
  //     "Domaines variés couvrant les dernières pratiques et innovations en orthophonie",
  //     "Formats flexibles : en ligne, en direct, ou en différé selon votre emploi du temps",
  //     "Suivi personnalisé de votre progression et accès à vos certificats"
  //   ] 
  // },
  { 
    icon: <Users size={28} className='text-[#0d47a1]' />, 
    title: "Communauté d'experts", 
    // description: "Rejoignez un réseau dynamique où échanges, mentorat et collaboration sont au cœur de l’apprentissage.", 
    features: [
      "Échanges directs entre pairs pour partager expériences et conseils",
      "Programme de mentorat pour accompagner les jeunes professionnels",
      "Groupes de discussion thématiques et ateliers collaboratifs",
      "Opportunités de networking et partenariats professionnels"
    ] 
  }, 
  {
    icon: <Briefcase size={28} className='text-[#0d47a1]' />,
    title: "Réseau professionnel & Opportunités",
    // description: "Accédez à un réseau dédié pour découvrir des opportunités d’emploi, stages et collaborations en orthophonie en Algérie.",
    features: [
      "Offres d’emploi régulièrement mises à jour",
      "Mise en relation directe avec des recruteurs et structures",
      "Stages et missions pour enrichir votre expérience",
      "Événements de networking et rencontres professionnelles"
    ]
  }


];

  const featuredTrainings = [
    { title: "Troubles du langage chez l'enfant", instructor: "Dr. Marie Dubois", description: "Approches innovantes pour le diagnostic...", duration: "6h", price: "Bientôt", rating: 4.8 },
    { title: "Rééducation post-AVC", instructor: "Dr. Pierre Martin", description: "Techniques de rééducation adaptées...", duration: "4h", price: "Bientôt", rating: 4.9 },
    { title: "Dyslexie et nouvelles technologies", instructor: "Dr. Sophie Bernard", description: "Intégration des outils numériques...", duration: "3h", price: "Bientôt", rating: 4.7 }
  ];

  return (
    <section id="training" className="training-section overflow-x-hidden py-16 bg-blue-100">
      <div className="container  ">
        <div ref={headerRef} className="animated-header text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-[#0d47a1] mb-2">
            OrthoCabinet <span className="text-color">Communauté</span>
          </h2>
          
          <p className="text-xl text-gray-700  max-w-3xl mx-auto">
            Ensemble, faisons évoluer l’orthophonie en Algérie — apprendre, partager et grandir ensemble.
          </p>
        </div>
        
        {/* <div className="training-content"> */}
          {/* <div className="training-info">
            <h3 ref={contentTitleRef} className="animated-element from-left">Ensemble, faisons évoluer l’orthophonie en Algérie</h3>
             */}
            {/* <p ref={contentP1Ref} className="animated-element from-right" style={{ transitionDelay: '100ms' }}>
              Orthocabinet Communauté est une plateforme dédiée à toutes les personnes engagées dans le domaine de l’orthophonie en Algérie : 
              étudiants, futurs orthophonistes, professionnels en exercice, formateurs et stagiaires. 
              Un espace pensé pour apprendre, partager et grandir ensemble.
            </p>

            <p  ref={contentP2Ref} className="animated-element from-left" style={{ transitionDelay: '200ms' }}>
              Rejoignez un lieu de formation continue et d’échange, où les savoirs circulent librement, 
              au service d’une orthophonie accessible, humaine et tournée vers l’avenir.
            </p> */}
            {/* <p>Une communauté pour apprendre, partager et faire évoluer l’orthophonie en Algérie.</p> */}
            
            {/* <div ref={statsRef} className="training-stats animated-element from-left" style={{transitionDelay: '300ms'}}>
              <div className="stat-item"><span className="stat-number">80+</span><span className="stat-label">Formations disponibles</span></div>
              <div className="stat-item"><span className="stat-number">50+</span><span className="stat-label">Formateurs experts</span></div>
              <div className="stat-item"><span className="stat-number">100+</span><span className="stat-label">Participants formés</span></div>
              <div className="stat-item"><span className="stat-number">4.8/5</span><span className="stat-label">Note moyenne</span></div>
            </div> */}
          {/* </div> */}
          
          {/* <div className="training-image animated-element from-right max-h-80 w-auto object-cover rounded-lg)" ref={imageRef} style={{transitionDelay: '400ms'}}>
            <img src="https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" alt="Formation" />
          </div> */}
        {/* </div>s */}
        
        <div className="training-types">
          {trainingTypes.map((training, index) => (
            <TrainingCard key={index} {...training} index={index} />
          ))}
        </div>

        {/* <div className="featured-trainings">
          <h3 ref={featuredTitleRef} className="animated-element from-left">Formations populaires</h3>
          <div className="training-list">
            {featuredTrainings.map((training, index) => (
              <div key={index} ref={el => trainingItemsRef.current[index] = el} className="training-item animated-element from-bottom" style={{transitionDelay: `${100 + index * 100}ms`}}>
                <div className="training-item-header">
                  <div>
                    <h4>{training.title}</h4>
                    <p className="training-instructor">Par {training.instructor}</p>
                  </div>
                  <span className="training-price">{training.price}</span>
                </div>
                <p className="training-description">{training.description}</p>
                <div className="training-meta">
                  <div className="training-duration"><Clock size={14} /><span>{training.duration}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div> */}
        
        <div className="text-center mt-16">
          <p className="mb-4 text-gray-700">Prêt à rejoindre l’aventure ?</p>
          <a href="#contact" className="btn bg-[#0d47a1] text-white inline-flex items-center gap-2 px-6 py-3 rounded-lg">
            <PresentationChart size={16} />
            Rejoignez la communauté
          </a>
        </div>

      </div>
    </section>
  );
};

export default TrainingSection;