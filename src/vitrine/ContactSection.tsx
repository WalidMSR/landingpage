import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Mail, Phone, HelpCircle } from 'lucide-react';
import './ContactSection.css';

const ContactSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState('contact');
  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const faqRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = [sectionRef.current, formRef.current, faqRef.current];

    elements.forEach((element) => {
      if (element) {
        observer.observe(element);
      }
    });

    return () => {
      elements.forEach((element) => {
        if (element) {
          observer.unobserve(element);
        }
      });
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Merci pour votre message ! Nous vous contacterons bientôt.');
  };

  const faqs = [
    {
      question: "Comment puis-je essayer Orthocabinet gratuitement ?",
      answer: "Nous offrons une période d'essai gratuite de 30 jours sans engagement. Il vous suffit de vous inscrire sur notre plateforme pour y accéder immédiatement."
    },
    {
      question: "Mes données patients sont-elles sécurisées ?",
      answer: "Absolument. Nous respectons scrupuleusement le RGPD et utilisons des protocoles de chiffrement avancés pour garantir la confidentialité et la sécurité de toutes les données médicales."
    },
    {
      question: "Puis-je importer mes données depuis un autre logiciel ?",
      answer: "Oui, Orthocabinet est compatible avec la plupart des formats d'exportation standards utilisés par d'autres logiciels de gestion. Notre équipe peut également vous aider dans ce processus."
    },
    {
      question: "Proposez-vous des formations pour utiliser l'application ?",
      answer: "Nous offrons des webinaires gratuits hebdomadaires ainsi que des tutoriels vidéo. Pour une formation personnalisée, vous pouvez réserver une session individuelle avec notre équipe."
    }
  ];

  return (
    <section id="contact" className="contact-section py-16" ref={sectionRef}>
      <div className="container">
        <h2 className="section-title">Contact</h2>
        
        <div className="contact-tabs">
          <button 
            className={`tab-btn ${activeTab === 'contact' ? 'active' : ''}`}
            onClick={() => setActiveTab('contact')}
          >
            <MessageSquare size={20} />
            <span>Nous contacter</span>
          </button>
          <button 
            className={`tab-btn ${activeTab === 'faq' ? 'active' : ''}`}
            onClick={() => setActiveTab('faq')}
          >
            <HelpCircle size={20} />
            <span>FAQ</span>
          </button>
        </div>
        
        <div className="contact-content">
          {activeTab === 'contact' ? (
            <div className="contact-form-container">
              <div className="contact-info">
                <div className="contact-info-item">
                  <Mail size={24} />
                  <span>contact@orthocabinet.fr</span>
                </div>
                <div className="contact-info-item">
                  <Phone size={24} />
                  <span>+33 1 23 45 67 89</span>
                </div>
                <div className="contact-demo">
                  <h3>Besoin d'une démo ?</h3>
                  <p>
                    Vous souhaitez voir l'application en action ? Réservez une
                    démonstration personnalisée avec un membre de notre équipe.
                  </p>
                  <button className="btn btn-primary">Demander une démo</button>
                </div>
              </div>
              
              <form className="contact-form" ref={formRef} onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="name">Nom</label>
                  <input type="text" id="name" required />
                </div>
                
                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input type="email" id="email" required />
                </div>
                
                <div className="form-group">
                  <label htmlFor="subject">Sujet</label>
                  <input type="text" id="subject" required />
                </div>
                
                <div className="form-group">
                  <label htmlFor="message">Message</label>
                  <textarea id="message" rows={5} required></textarea>
                </div>
                
                <button type="submit" className="btn bg-primary-900 hover:bg-primary-600 text-white">
                  Envoyer
                </button>
              </form>
            </div>
          ) : (
            <div className="faq-container" ref={faqRef}>
              {faqs.map((faq, index) => (
                <div className="faq-item" key={index}>
                  <h3 className="faq-question">{faq.question}</h3>
                  <p className="faq-answer">{faq.answer}</p>
                </div>
              ))}
              
              <div className="faq-more">
                <p>
                  Vous ne trouvez pas la réponse à votre question ? 
                  <button 
                    className="switch-to-contact" 
                    onClick={() => setActiveTab('contact')}
                  >
                    Contactez-nous
                  </button>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
