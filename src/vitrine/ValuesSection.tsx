import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { HeartHandshake, CheckCircle, ShieldCheck, Repeat2 } from "lucide-react";
import './ValuesSection.css';

interface ValueCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  index: number;
}

const ValueCard: React.FC<ValueCardProps> = ({ icon, title, description, index }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, index * 200);
        } else {
          entry.target.classList.remove('visible');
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
    <div className="value-card animated-card" ref={cardRef}>
      <div className="value-icon">{icon}</div>
      <h3 className="value-title text-[#333333]">{title}</h3>
      <p className="value-description">{description}</p>
    </div>
  );
};

const ValuesSection = forwardRef<HTMLDivElement>((props, ref) => {
  const headerRef = useRef<HTMLDivElement>(null);

  // Expose la ref interne au parent
  useImperativeHandle(ref, () => headerRef.current as HTMLDivElement);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        } else {
          entry.target.classList.remove('visible');
        }
      },
      { threshold: 0.1 }
    );

    if (headerRef.current) observer.observe(headerRef.current);
    return () => {
      if (headerRef.current) observer.unobserve(headerRef.current);
    };
  }, []);

  const values = [
  {
    icon: <HeartHandshake size={28} />,
    title: "Empathie",
    description:
      "Conçue pour les orthophonistes et leurs patients, notre interface intuitive met l’humain au centre de chaque interaction.",
  },
  {
    icon: <CheckCircle size={28} />,
    title: "Fiabilité",
    description:
      "Une application stable, rigoureusement testée, qui garantit une expérience fluide et sans interruption.",
  },
  {
    icon: <ShieldCheck size={28} />,
    title: "Confidentialité",
    description:
      "Respect strict du RGPD et sécurisation des données de santé pour une gestion confidentielle des dossiers médicaux.",
  },
  {
    icon: <Repeat2 size={28} />,
    title: "Adaptabilité",
    description:
      "Évolutive et flexible, notre solution s’adapte aux réalités du terrain et aux différentes pratiques orthophoniques.",
  },
];

  return (
    <section id="values" className="values-section py-16">
      <div className="container">
        <div className="section-header animated-header text-center " ref={headerRef}>
          <h2 className="text-3xl md:text-4xl font-bold text-[#0d47a1] mb-4">Nos valeurs : EFCA</h2>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
                Chaque lettre incarne une valeur fondamentale qui guide le développement d'Orthocabinet.
          </p>
        </div>

        <div className="values-grid">
          {values.map((value, index) => (
            <ValueCard
              key={index}
              icon={value.icon}
              title={value.title}
              description={value.description}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
});

export default ValuesSection;
