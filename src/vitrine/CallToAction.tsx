import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import './CallToAction.css';

const CallToAction = forwardRef<HTMLDivElement>((props, ref) => {
  const internalRef = useRef<HTMLDivElement>(null);

  // Permet d'exposer la ref interne au parent via la ref passée
  useImperativeHandle(ref, () => internalRef.current as HTMLDivElement);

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
      { threshold: 0.2 }
    );

    if (internalRef.current) {
      observer.observe(internalRef.current);
    }

    return () => {
      if (internalRef.current) {
        observer.unobserve(internalRef.current);
      }
    };
  }, []);

  const handleEmailClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    window.location.href = 'mailto:wissalamnseri@gmail.com';
  };

  return (
    <section id="cta" className="bg-primary-900">
      <div
        ref={internalRef}
        className="cta-anim-group container mx-auto px-4 md:px-6 py-12 text-center"
      >
        <h2 className="animated-item from-bottom text-2xl md:text-3xl font-bold text-white mb-3">
          Prêt à transformer votre pratique ?
        </h2>

        <p
          className="animated-item from-bottom text-lg text-primary-100 max-w-3xl mx-auto mb-6"
          style={{ transitionDelay: '150ms' }}
        >
          Rejoignez des milliers d'orthophonistes qui ont simplifié leur quotidien avec OrthoGest.
        </p>

        <div
          className="animated-item from-bottom flex flex-col sm:flex-row gap-4 justify-center"
          style={{ transitionDelay: '300ms' }}
        >
          <button className="bg-white hover:bg-gray-200 text-primary-700 py-3 px-8 rounded-md transition-colors font-medium text-lg">
            <a href="comming-soon.html" target="_blank" rel="noopener noreferrer">
              Commencer gratuitement
            </a>
          </button>
          <button
            onClick={handleEmailClick}
            className="bg-primary-700 hover:bg-primary-800 text-white py-3 px-8 rounded-md transition-colors font-medium text-lg border border-primary-500"
          >
            Envoyer un email
          </button>
        </div>
      </div>
    </section>
  );
});

export default CallToAction;
