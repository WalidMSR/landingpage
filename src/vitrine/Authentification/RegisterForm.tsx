import React, { useState, FormEvent } from "react";
import { Link } from "react-router-dom";
import signUpImage from "../../assets/sign_up.jpg";
import {Input} from "../../dashboard/components/ui-ortho/Input";
import { Button } from "../../dashboard/components/ui-ortho/Button";
import Select from "react-select";
interface FormValues {
  username: string;
  email: string;
  password1: string;
  password2: string;
  nom_medecin: string;
  prenom_medecin: string;
  sexe: string;
  age: string;
  telephone_perso: string;
  //role: string; // Ajouté !
 // cabinet_name: string;
 // cabinet_address: string;
 // cabinet_ville: string;
 // cabinet_telephone: string;
 // cabinet_mail: string;
}

interface FormErrors {
  [key: string]: string;
}

const initialValues: FormValues = {
  username: "",
  email: "",
  password1: "",
  password2: "",
  nom_medecin: "",
  prenom_medecin: "",
  sexe: "",
  age: "",
  telephone_perso: "",
  //role: "", // Ajouté !
  //cabinet_name: "",
  //cabinet_address: "",
  //cabinet_ville: "",
  //cabinet_telephone: "",
  //cabinet_mail: "",
};

const sexeOptions = [
  { value: 'Femme', label: 'Femme' },
  { value: 'Homme', label: 'Homme' },
  // { value: 'Autre', label: 'Autre' },
];

export default function RegistrationForm() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [submittedData, setSubmittedData] = useState<FormValues | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const validate = (): FormErrors => {
    const newErrors: FormErrors = {};
    if (!values.username) newErrors.username = "Nom d'utilisateur requis";
    if (!values.email) newErrors.email = "Email requis";
    if (!values.password1) newErrors.password1 = "Mot de passe requis";
    if (values.password1 !== values.password2) newErrors.password2 = "Les mots de passe ne correspondent pas";
    if (!values.nom_medecin) newErrors.nom_medecin = "Nom du médecin requis";
    if (!values.prenom_medecin) newErrors.prenom_medecin = "Prénom du médecin requis";
    if (!values.sexe) newErrors.sexe = "Sexe requis";
    if (!values.age) newErrors.age = "Âge requis";
    //if (!values.telephone_perso) newErrors.telephone_perso = "Téléphone personnel requis";
    //if (!values.role) newErrors.role = "Rôle requis";  Ajouté !
    //if (!values.cabinet_name) newErrors.cabinet_name = "Nom du cabinet requis";
    //if (!values.cabinet_address) newErrors.cabinet_address = "Adresse du cabinet requise";
    //if (!values.cabinet_ville) newErrors.cabinet_ville = "Ville du cabinet requise";
    //if (!values.cabinet_telephone) newErrors.cabinet_telephone = "Téléphone du cabinet requis";
    //if (!values.cabinet_mail) newErrors.cabinet_mail = "Email du cabinet requis";
    return newErrors;
  };

 // Fonction utilitaire pour récupérer un cookie par son nom
function getCookie(name: string): string | null {
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      cookie = cookie.trim();
      if (cookie.startsWith(name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

const handleSubmit = async (e: FormEvent) => {
  e.preventDefault();

  const validationErrors = validate();
  setErrors(validationErrors);

  if (Object.keys(validationErrors).length === 0) {
    try {
      const payload = {
        username: values.username,
        email: values.email,
        password1: values.password1,
        password2: values.password2,
        nom_medecin: values.nom_medecin,
        prenom_medecin: values.prenom_medecin,
        age: parseInt(values.age, 10),
        sexe: values.sexe,
        telephone_perso: values.telephone_perso,
        role: 'chef_cabinet',  // oPar defaut 
        //cabinet: {
         // name: values.cabinet_name,
         // address: values.cabinet_address,
         // telephone: values.cabinet_telephone,
         // mail: values.cabinet_mail,
         // ville: values.cabinet_ville,
        //}
      };
      

      // Récupération du token CSRF depuis le cookie
      const csrftoken = getCookie('csrftoken');

      const response = await fetch("http://127.0.0.1:8000/api/accounts/register/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrftoken || '',  // Ajout du token CSRF dans l'en-tête
        },
        credentials: 'include', // Important pour envoyer les cookies avec la requête
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const responseText = await response.text();

        let errorText = '';
        try {
          const errorData = JSON.parse(responseText);
          errorText = JSON.stringify(errorData, null, 2);
        } catch {
          errorText = responseText;
        }

        const errorMessage = `Erreur d'inscription (status ${response.status}):\n${errorText}`;
        console.error(errorMessage);
        setErrors({ general: errorMessage });
        return;
      }

      setSubmitted(true);
      setSubmittedData(values);
      setValues(initialValues);

    } catch (error: any) {
      console.error('Erreur réseau ou exception:', error);
      setErrors({ general: `Erreur réseau. Veuillez réessayer.\nDétail : ${error.message || error}` });
    }
  }
};


  return (
    <div className="min-h-screen bg-white flex items-start justify-center pt-24 pb-24 px-2">
      {/* <div className="w-full max-w-7xl bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row"> */}
      <div className="md:w-3/4 w-full max-w-7xl bg-white rounded-2xl shadow-xl overflow-hidden mt-16">
        {/* Image section */}
        {/* <div className="md:w-1/2 w-full flex-shrink-0 ">
          <img
            src={signUpImage}
            alt="Illustration inscription"
            className="w-full h-48 md:h-full object-cover rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none"
          />
        </div> */}
        {/* Form section */}
        {/* <div className="md:w-1/2 w-full p-4 sm:p-8 bg-gray-50 flex flex-col justify-center"> */}
        <div className=" w-full p-4 sm:p-8 bg-white justify-center">
          <h2 className="text-2xl font-semibold text-gray-700 text-center mb-6">
            Créer un compte
          </h2>
          {submitted ? (
            <div>
              <div className="text-green-600 text-center mb-6">
                  Votre inscription est bien reçue et en attente de validation.
              </div>
              {/*{submittedData && (
                <div className="bg-green-50 border border-green-200 rounded p-4 mt-4">
                  <h3 className="font-bold mb-2 text-green-800">Données soumises :</h3>
                  <pre className="text-xs text-green-900">{JSON.stringify(submittedData, null, 2)}</pre>
                </div>
              )}*/}
              <div className="text-center mt-4">
                <Link to="/login" className="text-blue-600 underline">Se connecter</Link>
              </div>
            </div>
          ) : (
            <form className="space-y-6" onSubmit={handleSubmit} noValidate>
              {/* User Info */}
              <div className="space-y-4">
                <h3 className="text-xl font-medium text-gray-700 mb-4">
                  Informations utilisateur
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* username  */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="username">
                      Nom d'utilisateur 
                    </label>
                    <Input
                      type="text"
                      name="username"
                      value={values.username}
                      onChange={handleChange}
                      className="w-full border rounded px-3 py-2"
                      required
                      minLength={3}
                      maxLength={20}
                    />
                    {errors.username && (
                      <p className="text-red-500 text-sm">{errors.username}</p>
                    )}
                  </div>
                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="email">
                      Email 
                    </label>
                    <Input
                      type="email"
                      name="email"
                      value={values.email}
                      onChange={handleChange}
                      className="w-full border rounded px-3 py-2"
                      required
                      pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                    />
                    {errors.email && (
                      <p className="text-red-500 text-sm">{errors.email}</p>
                    )}
                  </div>
                
              
              
                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="password1">
                    Mot de passe 
                  </label>
                  <Input
                    type="password"
                    name="password1"
                    value={values.password1}
                    onChange={handleChange}
                    className="w-full border rounded px-3 py-2"
                    required
                    minLength={8}
                    maxLength={20}
                  />
                  {errors.password1 && (
                    <p className="text-red-500 text-sm">{errors.password1}</p>
                  )}
                </div>
                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="password2">
                    Confirmation du mot de passe 
                  </label>
                  <Input
                    type="password"
                    name="password2"
                    value={values.password2}
                    onChange={handleChange}
                    className="w-full border rounded px-3 py-2"
                    required
                  />
                  {errors.password2 && (
                    <p className="text-red-500 text-sm">{errors.password2}</p>
                  )}
                </div>
                </div>
              </div>


              {/* Doctor Info */}
              <div className="space-y-4">
                <h3 className="text-xl font-medium text-gray-800 mb-4">
                  Informations du médecin
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Doctor's Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="nom_medecin">
                      Nom  
                    </label>
                    <Input
                      type="text"
                      name="nom_medecin"
                      value={values.nom_medecin}
                      onChange={handleChange}
                      className="w-full border rounded px-3 py-2"
                      required
                      minLength={3}
                      maxLength={20}
                    />
                    {errors.nom_medecin && (
                      <p className="text-red-500 text-sm">{errors.nom_medecin}</p>
                    )}
                  </div>
                  {/* Doctor's First Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="prenom_medecin">
                      Prénom  
                    </label>
                    <Input
                      type="text"
                      name="prenom_medecin"
                      value={values.prenom_medecin}
                      onChange={handleChange}
                      className="w-full border rounded px-3 py-2"
                      required
                      minLength={3}
                      maxLength={20}
                    />
                    {errors.prenom_medecin && (
                      <p className="text-red-500 text-sm">{errors.prenom_medecin}</p>
                    )}
                  </div>
                  {/* Sexe */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="sexe">
                      Sexe 
                    </label>
                    <Select
                      name="sexe"
                      options={sexeOptions}
                      value={sexeOptions.find(option => option.value === values.sexe) || null}
                      onChange={selectedOption => setValues({ ...values, sexe: selectedOption ? selectedOption.value : '' })}
                      className="w-full"
                      placeholder="Sélectionner"
                      required
                    />

                    {errors.sexe && (
                      <p className="text-red-500 text-sm">{errors.sexe}</p>
                    )}
                  </div>
                  {/* Age */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="age">
                      Âge 
                    </label>
                    <Input
                      type="number"
                      name="age"
                      value={values.age}
                      onChange={handleChange}
                      className="w-full border rounded px-3 py-2"
                      required
                      min={18}
                      max={100}
                    />
                    {errors.age && (
                      <p className="text-red-500 text-sm">{errors.age}</p>
                    )}
                  </div>
                  {/* Téléphone personnel */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="telephone_perso">
                      Téléphone personnel
                    </label>
                    <Input
                      type="tel"
                      name="telephone_perso"
                      value={values.telephone_perso}
                      onChange={handleChange}
                      className="w-full border rounded px-3 py-2"
                      //required
                      pattern="^\+?[\d\s]+$"
                    />
                    {errors.telephone_perso && (
                      <p className="text-red-500 text-sm">{errors.telephone_perso}</p>
                    )}
                  </div>
                </div>
              </div>
              


              {/* Cabinet Info */}
              <div className="space-y-4">
                <h3 className="text-xl font-medium text-gray-800 mb-4">
                  Informations du cabinet
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Nom du cabinet */}
                  <div>
                    
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="cabinet_name">
                      Nom 
                    </label>
                    <Input
                      type="text" 
                      name="cabinet_name"
                      value={values.cabinet_name}
                      onChange={handleChange}
                      className="w-full border rounded px-3 py-2"
                      required
                      minLength={3}
                      maxLength={20}
                    />
                    {errors.cabinet_name && (
                      <p className="text-red-500 text-sm">{errors.cabinet_name}</p>
                    )}
                  </div>
                  
                  {/* Adresse du cabinet */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="cabinet_address">
                      Adresse 
                    </label>
                    <Input
                      type="text"
                      name="cabinet_address"
                      value={values.cabinet_address}
                      onChange={handleChange}
                      className="w-full border rounded px-3 py-2"
                      required
                      minLength={3}
                      maxLength={50}
                    />
                    {errors.cabinet_address && (
                      <p className="text-red-500 text-sm">{errors.cabinet_address}</p>
                    )}
                  </div>

                  {/* Ville du cabinet */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="cabinet_ville">
                      Ville 
                    </label>
                    <Input
                      type="text"
                      name="cabinet_ville"
                      value={values.cabinet_ville}
                      onChange={handleChange}
                      className="w-full border rounded px-3 py-2"
                      required
                      minLength={3}
                      maxLength={20}
                    />
                    {errors.cabinet_ville && (
                      <p className="text-red-500 text-sm">{errors.cabinet_ville}</p>
                    )}
                  </div>

                  {/* Téléphone du cabinet */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="cabinet_telephone">
                      Téléphone du cabinet 
                    </label>
                    <Input
                      type="tel"
                      name="cabinet_telephone"
                      value={values.cabinet_telephone}
                      onChange={handleChange}
                      className="w-full border rounded px-3 py-2"
                      required
                      pattern="^\+?[\d\s]+$"
                    />
                    {errors.cabinet_telephone && (
                      <p className="text-red-500 text-sm">{errors.cabinet_telephone}</p>
                    )}
                  </div>

                  {/* Email du cabinet */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="cabinet_mail">
                      Email du cabinet
                    </label>
                    <Input
                      type="email"
                      name="cabinet_mail"
                      value={values.cabinet_mail}
                      onChange={handleChange}
                      className="w-full border rounded px-3 py-2"
                      //required
                      pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
                    />
                    {errors.cabinet_mail && (
                      <p className="text-red-500 text-sm">{errors.cabinet_mail}</p>
                    )}
                  </div>


                </div>
              </div>

              {/* Justificatif du paiement */}
              <div className="space-y-4">
                <h3 className="text-xl font-medium text-gray-800 mb-4">
                  Informations du paiement
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="justificatif_paiement">
                      Justificatif 
                    </label>
                    <Input
                      type="file"
                      name="justificatif_paiement"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setValues({ ...values, justificatif_paiement: file });
                        }
                      }}
                      accept=".pdf,.jpg,.jpeg,.png"
                    />
                  </div>
                </div>
              </div>

              {errors.general && (
                <p className="text-red-500 text-sm">{errors.general}</p>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded hover:bg-blue-700 transition duration-200"
              >
                S'inscrire
              </Button>

              {/*  Lien pour se connecter */}
              <div className="text-center text-gray-600 text-sm">
                Déjà inscrit ? <Link to="/login" className="text-sm text-blue-600 hover:underline ml-2">Se connecter</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}




// 




// import { Link, useNavigate } from 'react-router-dom';
// import { Card } from '../../dashboard/src/components/ui/Card';
// import { Input } from '../../dashboard/src/components/ui/Input';
// import { Button } from '../../dashboard/src/components/ui/Button';
// import { Select } from '../../dashboard/src/components/ui/Select';
// import { 
//   Eye, EyeOff, Home, AlertCircle, CheckCircle, ArrowLeft, 
//   Users, MessageSquare, BookOpen, Award, Calendar, 
//   ExternalLink, Star, Heart, Lightbulb
// } from 'lucide-react';
// import { authService, RegisterData } from '../../dashboard/src/services/authService';

// export const Register: React.FC = () => {
//   const [formData, setFormData] = useState<RegisterData>({
//     email: '',
//     avatar: null,
//     password_confirm: '',
//     password: '',
//     firstName: '',
//     lastName: '',
//     role: 'chef_cabinet', // Par défaut, le rôle est chef de cabinet
//     username: '',
//   });
//   const [confirmPassword, setConfirmPassword] = useState('');
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
//   const [error, setError] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [success, setSuccess] = useState(false);
//   const [acceptTerms, setAcceptTerms] = useState(false);
//   const [joinCommunity, setJoinCommunity] = useState(true);
//   const navigate = useNavigate();

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError('');

//     // Validation
//     if (!acceptTerms) {
//       setError('Vous devez accepter les conditions d\'utilisation');
//       return;
//     }

//     if (formData.password !== confirmPassword) {
//       setError('Les mots de passe ne correspondent pas');
//       return;
//     }

//     if (formData.password.length < 8) {
//       setError('Le mot de passe doit contenir au moins 8 caractères');
//       return;
//     }

//     try {
//       setLoading(true);
//       await authService.register(formData);
//       setSuccess(true);
      
//       // Rediriger vers la page de connexion après 3 secondes
//       setTimeout(() => {
//         navigate('/login', { 
//           state: { 
//             message: 'Inscription réussie ! Vous pouvez maintenant vous connecter.',
//             joinCommunity: joinCommunity
//           } 
//         });
//       }, 3000);
//     } catch (err: any) {
//       setError(err.message || 'Une erreur est survenue lors de l\'inscription');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Ignorer toute modification du champ role pour garder la valeur par défaut
//   const handleInputChange = (field: keyof RegisterData, value: string) => {
//     if (field === 'role') return; // Ne pas modifier le rôle
//     setFormData(prev => ({ ...prev, [field]: value }));
//   };

//   const communityFeatures = [
//     {
//       icon: <Users size={24} />,
//       title: 'Réseau professionnel',
//       description: 'Connectez-vous avec plus de 5000 orthophonistes en France'
//     },
//     {
//       icon: <BookOpen size={24} />,
//       title: 'Formations continues',
//       description: 'Accédez à des webinaires et formations certifiantes'
//     },
//     {
//       icon: <MessageSquare size={24} />,
//       title: 'Forums d\'échange',
//       description: 'Partagez vos expériences et posez vos questions'
//     },
//     {
//       icon: <Award size={24} />,
//       title: 'Ressources exclusives',
//       description: 'Matériel pédagogique et outils d\'évaluation'
//     }
//   ];

//   const testimonials = [
//     {
//       name: 'Dr. Sophie Moreau',
//       role: 'Orthophoniste depuis 15 ans',
//       content: 'La communauté m\'a permis de découvrir de nouvelles approches thérapeutiques.',
//       rating: 5
//     },
//     {
//       name: 'Marie Dubois',
//       role: 'Jeune diplômée',
//       content: 'Un soutien précieux pour débuter ma carrière avec confiance.',
//       rating: 5
//     }
//   ];

//   if (success) {
//     return (
//       <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center p-4">
//         <Card className="p-8 max-w-lg w-full text-center">
//           <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
//             <CheckCircle size={40} className="text-green-600" />
//           </div>
//           <h2 className="text-3xl font-bold text-gray-900 mb-4">Bienvenue dans OrthoCabinet !</h2>
//           <p className="text-gray-600 mb-6">
//             Votre compte a été créé avec succès. 
//             {joinCommunity && ' Vous recevrez bientôt un email pour rejoindre notre communauté.'}
//           </p>
//           <div className="flex items-center justify-center space-x-2 text-blue-600">
//             <div className="animate-spin w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full"></div>
//             <span>Redirection en cours...</span>
//           </div>
//         </Card>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 pt-20">
//       {/* Header */}
      

//       <div className="flex items-center justify-center p-4 py-12 ">
//         <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
//           {/* Section gauche - Informations */}
//           <div className="lg:col-span-1 space-y-8">
//             <div className="text-center lg:text-left">
//               <h1 className="text-4xl font-bold text-gray-900 mb-4">
//                 Rejoignez OrthoCabinet
//               </h1>
//               <p className="text-xl text-gray-600 mb-8">
//                 Votre cabinet + notre communauté = succès garanti
//               </p>
//             </div>
            
//             <div className="bg-white rounded-2xl p-6 shadow-lg">
//               <h3 className="text-lg font-semibold text-gray-900 mb-6">Pourquoi nous choisir ?</h3>
//               <div className="space-y-4">
//                 <div className="flex items-start space-x-3">
//                   <CheckCircle size={20} className="text-green-500 mt-0.5 flex-shrink-0" />
//                   <div>
//                     <div className="font-medium text-gray-900">14 jours gratuits</div>
//                     <div className="text-sm text-gray-600">Testez toutes les fonctionnalités sans engagement</div>
//                   </div>
//                 </div>
//                 <div className="flex items-start space-x-3">
//                   <CheckCircle size={20} className="text-green-500 mt-0.5 flex-shrink-0" />
//                   <div>
//                     <div className="font-medium text-gray-900">Support personnalisé</div>
//                     <div className="text-sm text-gray-600">Formation et accompagnement inclus</div>
//                   </div>
//                 </div>
//                 <div className="flex items-start space-x-3">
//                   <CheckCircle size={20} className="text-green-500 mt-0.5 flex-shrink-0" />
//                   <div>
//                     <div className="font-medium text-gray-900">Conformité RGPD</div>
//                     <div className="text-sm text-gray-600">Sécurité et confidentialité garanties</div>
//                   </div>
//                 </div>
//                 <div className="flex items-start space-x-3">
//                   <CheckCircle size={20} className="text-green-500 mt-0.5 flex-shrink-0" />
//                   <div>
//                     <div className="font-medium text-gray-900">Mises à jour gratuites</div>
//                     <div className="text-sm text-gray-600">Nouvelles fonctionnalités automatiques</div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Témoignages */}
//             <div className="space-y-4">
//               {testimonials.map((testimonial, index) => (
//                 <div key={index} className="bg-white rounded-xl p-4 shadow-sm">
//                   <div className="flex items-center mb-2">
//                     {[...Array(testimonial.rating)].map((_, i) => (
//                       <Star key={i} size={14} className="text-yellow-400 fill-current" />
//                     ))}
//                   </div>
//                   <p className="text-sm text-gray-600 mb-3 italic">"{testimonial.content}"</p>
//                   <div>
//                     <div className="text-sm font-semibold text-gray-900">{testimonial.name}</div>
//                     <div className="text-xs text-gray-500">{testimonial.role}</div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Section centrale - Formulaire d'inscription */}
//           <div className="lg:col-span-1">
//             <Card className="p-8">
//               <div className="text-center mb-8">
//                 <h2 className="text-2xl font-bold text-gray-900">Créer un compte</h2>
//                 <p className="text-gray-600 mt-2">Commencez votre essai gratuit aujourd'hui</p>
//               </div>

//               <form onSubmit={handleSubmit} className="space-y-6">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <Input
//                     label="Prénom"
//                     value={formData.firstName}
//                     onChange={(e) => handleInputChange('firstName', e.target.value)}
//                     placeholder="Votre prénom"
//                     required
//                     fullWidth
//                   />
//                   <Input
//                     label="Nom"
//                     value={formData.lastName}
//                     onChange={(e) => handleInputChange('lastName', e.target.value)}
//                     placeholder="Votre nom"
//                     required
//                     fullWidth
//                   />
//                 </div>

//                 <Input
//                   label="Email professionnel"
//                   type="email"
//                   value={formData.email}
//                   onChange={(e) => handleInputChange('email', e.target.value)}
//                   placeholder="votre.email@cabinet.fr"
//                   required
//                   fullWidth
//                 />

//                 {/* Champ caché pour envoyer le rôle par défaut */}
//                 <input type="hidden" name="role" value="chef_cabinet" />

//                 {/* Le Select pour le rôle est supprimé/commenté pour ne pas permettre la modification */}
//                 {/*
//                 <Select
//                   label="Votre rôle"
//                   options={[
//                     { value: 'orthophoniste', label: 'Orthophoniste' },
//                     { value: 'chef_cabinet', label: 'Chef de Cabinet' },
//                     { value: 'secretaire', label: 'Secrétaire médicale' }
//                   ]}
//                   value={formData.role}
//                   onChange={(value) => handleInputChange('role', value as any)}
//                   fullWidth
//                 />
//                 */}

//                 <div className="relative">
//                   <Input
//                     label="Mot de passe"
//                     type={showPassword ? 'text' : 'password'}
//                     value={formData.password}
//                     onChange={(e) => handleInputChange('password', e.target.value)}
//                     placeholder="Minimum 8 caractères"
//                     required
//                     fullWidth
//                   />
//                   <button
//                     type="button"
//                     className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
//                     onClick={() => setShowPassword(!showPassword)}
//                   >
//                     {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
//                   </button>
//                 </div>

//                 <div className="relative">
//                   <Input
//                     label="Confirmer le mot de passe"
//                     type={showConfirmPassword ? 'text' : 'password'}
//                     value={confirmPassword}
//                     onChange={(e) => setConfirmPassword(e.target.value)}
//                     placeholder="Répétez votre mot de passe"
//                     required
//                     fullWidth
//                   />
//                   <button
//                     type="button"
//                     className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
//                     onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//                   >
//                     {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
//                   </button>
//                 </div>

//                 {/* Checkbox pour rejoindre la communauté */}
//                 <div className="space-y-4">
//                   <div className="flex items-start space-x-3">
//                     <input
//                       type="checkbox"
//                       id="joinCommunity"
//                       checked={joinCommunity}
//                       onChange={(e) => setJoinCommunity(e.target.checked)}
//                       className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
//                     />
//                     <label htmlFor="joinCommunity" className="text-sm text-gray-700">
//                       <span className="font-medium">Rejoindre OrthoCabinet Communauté</span>
//                       <span className="block text-gray-500 mt-1">
//                         Accédez à notre réseau professionnel, formations et ressources exclusives (recommandé)
//                       </span>
//                     </label>
//                   </div>

//                   <div className="flex items-start space-x-3">
//                     <input
//                       type="checkbox"
//                       id="acceptTerms"
//                       checked={acceptTerms}
//                       onChange={(e) => setAcceptTerms(e.target.checked)}
//                       className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
//                       required
//                     />
//                     <label htmlFor="acceptTerms" className="text-sm text-gray-700">
//                       J'accepte les{' '}
//                       <a href="#" className="text-blue-600 hover:underline">conditions d'utilisation</a>
//                       {' '}et la{' '}
//                       <a href="#" className="text-blue-600 hover:underline">politique de confidentialité</a>
//                     </label>
//                   </div>
//                 </div>

//                 {error && (
//                   <div className="p-3 bg-red-50 border border-red-200 rounded-md flex items-center space-x-2">
//                     <AlertCircle size={16} className="text-red-500" />
//                     <p className="text-sm text-red-600">{error}</p>
//                   </div>
//                 )}

//                 <Button
//                   type="submit"
//                   variant="primary"
//                   fullWidth
//                   disabled={loading}
//                   className="h-12"
//                 >
//                   {loading ? 'Création du compte...' : 'Créer mon compte gratuit'}
//                 </Button>
//               </form>

//               <div className="mt-6 text-center">
//                 <p className="text-gray-600">
//                   Vous avez déjà un compte ?{' '}
//                   <Link to="/login" className="text-blue-600 hover:underline font-medium">
//                     Se connecter
//                   </Link>
//                 </p>
//               </div>
//             </Card>
//           </div>

//           {/* Section droite - OrthoCabinet Communauté */}
//           <div className="lg:col-span-1 space-y-6">
//             <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-8 text-white">
//               <div className="flex items-center space-x-3 mb-6">
//                 <div className="p-2 bg-white/20 rounded-lg">
//                   <Users size={24} />
//                 </div>
//                 <div>
//                   <h3 className="text-xl font-bold">OrthoCabinet Communauté</h3>
//                   <p className="text-blue-100">Le réseau des professionnels</p>
//                 </div>
//               </div>

//               <div className="space-y-4 mb-6">
//                 {communityFeatures.map((feature, index) => (
//                   <div key={index} className="flex items-start space-x-3">
//                     <div className="p-2 bg-white/20 rounded-lg flex-shrink-0">
//                       <div className="text-white">{feature.icon}</div>
//                     </div>
//                     <div>
//                       <h4 className="font-semibold text-white">{feature.title}</h4>
//                       <p className="text-blue-100 text-sm">{feature.description}</p>
//                     </div>
//                   </div>
//                 ))}
//               </div>

//               <div className="bg-white/10 rounded-lg p-4 mb-6">
//                 <div className="flex items-center justify-between mb-2">
//                   <span className="text-white font-medium">Membres actifs</span>
//                   <span className="text-2xl font-bold text-white">5,247</span>
//                 </div>
//                 <div className="flex items-center justify-between mb-2">
//                   <span className="text-blue-100 text-sm">Discussions ce mois</span>
//                   <span className="text-white font-semibold">1,832</span>
//                 </div>
//                 <div className="flex items-center justify-between">
//                   <span className="text-blue-100 text-sm">Formations disponibles</span>
//                   <span className="text-white font-semibold">47</span>
//                 </div>
//               </div>

//               <a 
//                 href="https://communaute.orthocabinet.fr" 
//                 target="_blank" 
//                 rel="noopener noreferrer"
//                 className="inline-flex items-center space-x-2 bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors"
//               >
//                 <span>Découvrir la communauté</span>
//                 <ExternalLink size={16} />
//               </a>
//             </div>

//             {/* Événements à venir */}
//             <div className="bg-white rounded-2xl p-6 shadow-lg">
//               <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
//                 <Calendar size={20} className="mr-2 text-blue-600" />
//                 Événements à venir
//               </h3>
//               <div className="space-y-4">
//                 <div className="border-l-4 border-blue-500 pl-4">
//                   <div className="font-medium text-gray-900">Webinaire : Nouvelles approches en dyslexie</div>
//                   <div className="text-sm text-gray-500">15 janvier 2025 • 19h00</div>
//                   <div className="text-sm text-blue-600">Dr. Marie Rousseau</div>
//                 </div>
//                 <div className="border-l-4 border-green-500 pl-4">
//                   <div className="font-medium text-gray-900">Formation : Évaluation du langage oral</div>
//                   <div className="text-sm text-gray-500">22 janvier 2025 • 14h00</div>
//                   <div className="text-sm text-green-600">Formation certifiante</div>
//                 </div>
//                 <div className="border-l-4 border-purple-500 pl-4">
//                   <div className="font-medium text-gray-900">Congrès national d'orthophonie</div>
//                   <div className="text-sm text-gray-500">5-7 mars 2025 • Lyon</div>
//                   <div className="text-sm text-purple-600">Tarif préférentiel membres</div>
//                 </div>
//               </div>
//             </div>

//             {/* Citation inspirante */}
//             <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-6">
//               <div className="flex items-start space-x-3">
//                 <div className="p-2 bg-purple-200 rounded-lg">
//                   <Heart size={20} className="text-purple-600" />
//                 </div>
//                 <div>
//                   <p className="text-gray-700 italic mb-2">
//                     "Rejoindre OrthoCabinet Communauté a transformé ma pratique. 
//                     L'échange avec mes pairs m'a permis de découvrir de nouvelles méthodes 
//                     et d'améliorer mes résultats avec les patients."
//                   </p>
//                   <div className="text-sm">
//                     <div className="font-semibold text-gray-900">Dr. Claire Martin</div>
//                     <div className="text-gray-600">Orthophoniste, Paris</div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };