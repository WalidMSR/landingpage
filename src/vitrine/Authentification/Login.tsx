import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../dashboard/context/AuthContext';
// import { Card } from '../../dashboard/components/ui-ortho/Card';
import { Input } from '../../dashboard/components/ui-ortho/Input';
import { Button } from '../../dashboard/components/ui-ortho/Button';
import { Badge } from '../../dashboard/components/ui-ortho/Badge';
import { Eye, EyeOff, Home, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const success = await login({ username, password });
      if (success) {
        navigate('/dashboard');
      } else {
        setError('Nom d\'utilisateur ou mot de passe incorrect');
      }
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue lors de la connexion');
    }
  };

  // Comptes de démonstration (username !)
  const demoAccounts = [
    { username: 'WISSALMN', email: 'wissalmanseri@gmail.com', role: 'admin', name: 'Wissal Manseri' },
    { username: 'orthophoniste', email: 'anfelmanseri@gmail.com', role: 'orthophoniste', name: 'anfel Manseri' },
    { username: 'chef_cabinet', role: 'chef_cabinet' },

    // Ajoute d'autres comptes si besoin
  ];

  const fillDemoAccount = (username: string) => {
    setUsername(username);
    setPassword('WALIDOU_mn210899');
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge variant="primary" size="sm">Admin</Badge>;
      case 'chef_cabinet':
        return <Badge variant="secondary" size="sm">Chef Cabinet</Badge>;
      case 'orthophoniste':
        return <Badge variant="success" size="sm">Orthophoniste</Badge>;
      case 'assistant':
        return <Badge variant="info" size="sm">Secrétaire</Badge>;
      default:
        return <Badge size="sm">Autre</Badge>;
    }
  };

  
  
  

  return (
  <div className="min-h-screen bg-white flex flex-col items-center justify-start pt-24 pb-24 px-2">

    {/* 📦 Bloc avec le formulaire dans une box ombrée */}
    <div className="w-full max-w-3xl bg-white rounded-2xl shadow-xl overflow-hidden p-4 sm:p-8">
      {/* Section - Formulaire de connexion */}
      <h2 className="text-2xl font-semibold text-gray-700 text-center mb-6">
        Connexion
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          {/* Nom d'utilisateur */}
          <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="username">
            Nom d'utilisateur
          </label>
          <Input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Votre nom d'utilisateur"
            required
            fullWidth
          />

          {/* Mot de passe */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="password">
              Mot de passe
            </label>
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Votre mot de passe"
              required
              fullWidth
              className="pr-12"
            />
            <button
              type="button"
              className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
              onClick={() => setShowPassword((prev) => !prev)}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* Erreur éventuelle */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md flex items-center space-x-2">
            <AlertCircle size={16} className="text-red-500" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Bouton connexion */}
        <Button
          type="submit"
          variant="primary"
          fullWidth
          disabled={loading}
          className="h-12"
        >
          {loading ? 'Connexion...' : 'Se connecter'}
        </Button>
        
        {/* Lien vers l'inscription */}
        <div className="text-center text-gray-600 text-sm">
          Vous n'avez pas de compte ? 
          <Link to="/register" className="text-sm text-blue-600 ml-2 hover:underline"> S'inscrire</Link>
      </div>
      </form>

     
    </div>

    {/* 🎥 Section vidéo EN DEHORS de la box ombrée */}
    <div className="w-full max-w-3xl mt-16 px-4">
      <h2 className="text-2xl font-semibold text-gray-700 text-center mb-4">
        Comment utiliser OrthoCabinet ?
      </h2>

      <div className="aspect-w-16 aspect-h-">
        <iframe
          className="w-full h-[400px] rounded-lg"
          src="https://www.youtube.com/embed/ZvxAD3Pgs48"
          title="Démonstration OrthoCabinet"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
      </div>

      <p className="mt-4 text-center text-sm text-gray-500">
        Regardez cette démonstration pour comprendre comment fonctionne notre outil.
      </p>
    </div>

  </div>
);


  // return (
  //   <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
  //     <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
  //       {/* Section gauche - Branding */}
  //       <div className="hidden lg:block space-y-8">
  //         <div className="text-center">
  //           <div className="flex items-center justify-center mb-6">
  //             <div className="p-4 bg-blue-600 rounded-2xl">
  //               <Home size={48} className="text-white" />
  //             </div>
  //           </div>
  //           <h1 className="text-4xl font-bold text-gray-900 mb-4">OrthoCabinet</h1>
  //           <p className="text-xl text-gray-600 mb-8">
  //             Plateforme de gestion pour cabinets d'orthophonie
  //           </p>
  //         </div>
  //         <div className="bg-white rounded-2xl p-8 shadow-lg">
  //           <h3 className="text-lg font-semibold text-gray-900 mb-6">Fonctionnalités principales</h3>
  //           <div className="space-y-4">
  //             <div className="flex items-center space-x-3">
  //               <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
  //               <span className="text-gray-700">Gestion des patients et dossiers médicaux</span>
  //             </div>
  //             <div className="flex items-center space-x-3">
  //               <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
  //               <span className="text-gray-700">Planification des rendez-vous</span>
  //             </div>
  //             <div className="flex items-center space-x-3">
  //               <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
  //               <span className="text-gray-700">Rapports et évaluations</span>
  //             </div>
  //             <div className="flex items-center space-x-3">
  //               <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
  //               <span className="text-gray-700">Facturation et suivi financier</span>
  //             </div>
  //             <div className="flex items-center space-x-3">
  //               <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
  //               <span className="text-gray-700">Messagerie intégrée</span>
  //             </div>
  //           </div>
  //         </div>
  //       </div>

  //       {/* Section droite - Formulaire de connexion */}
  //       <div className="w-full max-w-md mx-auto">
  //         <Card className="p-8">
  //           <div className="text-center mb-8">
  //             <div className="lg:hidden flex items-center justify-center mb-4">
  //               <div className="p-3 bg-blue-600 rounded-xl">
  //                 <Home size={32} className="text-white" />
  //               </div>
  //             </div>
  //             <h2 className="text-2xl font-bold text-gray-900">Connexion</h2>
  //             <p className="text-gray-600 mt-2">Accédez à votre espace de travail</p>
  //           </div>

  //           <form onSubmit={handleSubmit} className="space-y-6">
  //             <Input
  //               label="Nom d'utilisateur"
  //               type="text"
  //               value={username}
  //               onChange={(e) => setUsername(e.target.value)}
  //               placeholder="Votre nom d'utilisateur"
  //               required
  //               fullWidth
  //             />

  //             <div className="relative">
  //               <Input
  //                 label="Mot de passe"
  //                 type={showPassword ? 'text' : 'password'}
  //                 value={password}
  //                 onChange={(e) => setPassword(e.target.value)}
  //                 placeholder="Votre mot de passe"
  //                 required
  //                 fullWidth
  //               />
  //               <button
  //                 type="button"
  //                 className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
  //                 onClick={() => setShowPassword(!showPassword)}
  //               >
  //                 {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
  //               </button>
  //             </div>

  //             {error && (
  //               <div className="p-3 bg-red-50 border border-red-200 rounded-md flex items-center space-x-2">
  //                 <AlertCircle size={16} className="text-red-500" />
  //                 <p className="text-sm text-red-600">{error}</p>
  //               </div>
  //             )}

  //             <Button
  //               type="submit"
  //               variant="primary"
  //               fullWidth
  //               disabled={loading}
  //               className="h-12"
  //             >
  //               {loading ? 'Connexion...' : 'Se connecter'}
  //             </Button>
  //           </form>

  //           {/* Comptes de démonstration */}
  //           <div className="mt-8 pt-6 border-t border-gray-200">
  //             <h3 className="text-sm font-medium text-gray-700 mb-4">Comptes de démonstration :</h3>
  //             <div className="space-y-3">
  //               {demoAccounts.map((account, index) => (
  //                 <button
  //                   key={index}
  //                   onClick={() => fillDemoAccount(account.username)}
  //                   className="w-full p-3 text-left bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
  //                 >
  //                   <div className="flex items-center justify-between">
  //                     <div>
  //                       <p className="text-sm font-medium text-gray-900">{account.name}</p>
  //                       <p className="text-xs text-gray-500">{account.email} (Username: {account.username})</p>
  //                     </div>
  //                     {getRoleBadge(account.role)}
  //                   </div>
  //                 </button>
  //               ))}
  //             </div>
  //             <p className="text-xs text-gray-500 mt-3">
  //               Mot de passe pour tous les comptes : <code className="bg-gray-100 px-1 rounded">WALIDOU_mn210899</code>
  //             </p>
  //           </div>
  //             <p className="text-xs text-gray-500 mt-6 text-center">
  //             Vous n'avez pas de compte ? 
  //             <NavLink to="/register" className="text-blue-500 hover:underline"> S'inscrire</NavLink>
  //             </p>

  //         </Card>
  //       </div>
  //     </div>
  //   </div>
  // );
};

