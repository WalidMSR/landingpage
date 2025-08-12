import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import logo from '../assets/TEST-W.png'; 
import { Link } from 'react-router-dom';
import { HashLink } from 'react-router-hash-link';

// 1. Accepte la prop 'isBgVisible' pour gérer le fond dynamique
const Navbar: React.FC<{ isBgVisible: boolean }> = ({ isBgVisible }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = () => {
    setIsMenuOpen(false);
  };

  const navLinks = [
    { to: '/#features', label: 'Fonctionnalités' },
    { to: '/#about', label: 'À propos' },
    { to: '/#training', label: 'Formation' },
    { to: '/#pricing', label: 'Tarifs' },
    { to: '/#contact', label: 'Contact' },
  ];

  return (
    <>
      <nav
        className={`fixed w-full z-50 transition-all duration-300 ${
          isScrolled || isMenuOpen || isBgVisible
            ? 'bg-white/80 backdrop-blur-lg shadow-md' 
            : 'bg-transparent'
        } ${isScrolled ? 'py-3' : 'py-4'}`}
      >
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <HashLink smooth to="/#home" className="flex items-center" onClick={handleLinkClick}>
              <img src={logo} alt="OrthoCabinet Logo" className="h-11 w-auto" />
            </HashLink>

            {/* Navigation Desktop */}
            <div className="hidden lg:flex items-center space-x-6">
              {navLinks.map(link => (
                <HashLink
                  key={link.to}
                  to={link.to}
                  smooth
                  className="text-gray-700 hover:text-primary-600 font-medium lg:text-base xl:text-lg pb-2 bg-left-bottom bg-gradient-to-r from-primary-600 to-primary-600 bg-[length:0%_2px] bg-no-repeat hover:bg-[length:100%_2px] transition-all duration-300 ease-out"
                  onClick={handleLinkClick}
                >
                  {link.label}
                </HashLink>
              ))}
              <Link to="/login" className="bg-primary-900 text-white hover:bg-primary-800 py-2 px-5 rounded-md transition-colors font-semibold" onClick={handleLinkClick}>
                Connexion
              </Link>
            </div>

            {/* Bouton Menu Mobile */}
            <div className="lg:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Toggle menu">
                {isMenuOpen ? <X size={28} className="text-gray-800" /> : <Menu size={28} className="text-gray-800" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Menu Mobile */}
      <div 
        className={`lg:hidden fixed inset-0 z-40 bg-white transition-transform duration-300 ease-in-out ${
          isMenuOpen ? 'transform-none' : 'translate-x-full'
        }`}
      >
        <div className="p-8 pt-24">
          <div className="flex flex-col items-start space-y-5">
            {navLinks.map(link => (
              <HashLink
                key={link.to}
                to={link.to}
                smooth
                className="text-gray-800 hover:text-primary-600 text-2xl font-semibold pb-2 bg-left-bottom bg-gradient-to-r from-primary-600 to-primary-600 bg-[length:0%_2px] bg-no-repeat hover:bg-[length:100%_2px] transition-all duration-300 ease-out"
                onClick={handleLinkClick}
              >
                {link.label}
              </HashLink>
            ))}
            <Link to="/login" className="bg-primary-900 text-white hover:bg-primary-800 py-2 px-5 rounded-md transition-colors font-semibold" onClick={handleLinkClick}>
              Connexion
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
