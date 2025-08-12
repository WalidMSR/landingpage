import React, { useState, useEffect } from 'react';
import axios from 'axios'; // uniquement pour isAxiosError
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, UserPlus, Trash2, Eye, Phone, Mail, MapPin, Calendar, Edit, FileSearch, Plus,Smartphone, Import } from 'lucide-react';
import { Badge } from '../../components/ui-ortho/Badge';
import { Button } from '../../components/ui-ortho/Button';
import { Input } from '../../components/ui-ortho/Input';
import { Select } from '../../components/ui-ortho/Select';
import { Card } from '../../components/ui-ortho/Card';
import { Avatar } from '../../components/ui-ortho/Avatar';
import { patientService } from '../../services/patientService'; 

export interface Patient {
  id: number;
  prenom: string;
  nom: string;
  date_naissance: string;
  ville_naissance?: string;
  sexe: 'M' | 'F';
  photo?: string | null;
  email?: string;
  telephone?: string;
  telephone_secondaire?: string;
  adresse?: string;
  statut: 'actif' | 'inactif' ;
  avatar?: string; // Added the avatar property
  trouble?: string | null;

}
export const Patients: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatients, setSelectedPatients] = useState<number[]>([]);


  useEffect(() => {
    if (location.state?.successMessage) {
      setSuccessMessage(location.state.successMessage);

      // Optionnel : effacer le message du state pour éviter réapparition si on revient en arrière
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  /* useEffect(() => {
    console.log('Chargement des patients...');
    apiClient.get('http://localhost:8000/api/patients/', )
      .then(response => setPatients(response.data))
      .catch(error => console.error('Erreur chargement patients:', error));
  }, []); */
  useEffect(() => {
    patientService.getPatients()
      .then(patients => setPatients(patients)) // patients est un tableau Patient[]
      .catch(error => console.error('Erreur chargement patients:', error));
  }, []);
  
  

  const filteredPatients = patients.filter(patient => {
    const lowerSearch = searchTerm.toLowerCase();

    // Recherche insensible à la casse sur plusieurs champs
    const matchesSearch =
      patient.prenom.toLowerCase().includes(lowerSearch) ||
      patient.nom.toLowerCase().includes(lowerSearch) ||
      (patient.email?.toLowerCase().includes(lowerSearch) ?? false) ||
      (patient.telephone?.includes(lowerSearch) ?? false);

  const matchesStatus =
    statusFilter === 'all' ||
    (patient.statut && patient.statut.toLowerCase().trim() === statusFilter.toLowerCase().trim());

  return matchesSearch && matchesStatus;
});



const handleDeletePatient = async (id: number) => {
  if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce patient ?')) return;

  try {
    // Utiliser la méthode centralisée du service patientService
    await patientService.deletePatient(id.toString());

    // Mise à jour locale de la liste des patients après suppression
    setPatients(prev => prev.filter(p => p.id !== id));
    setSelectedPatients(prev => prev.filter(pid => pid !== id));
  } catch (error: unknown) {
    console.error('Erreur suppression patient:', error);

    // Gestion robuste des erreurs avec vérification du type
    if (axios.isAxiosError(error)) {
      const response = error.response;
      if (response) {
        const contentType = response.headers?.['content-type'] || '';
        if (contentType.includes('application/json')) {
          alert('Erreur serveur : ' + JSON.stringify(response.data));
        } else if (contentType.includes('text/html')) {
          alert('Erreur serveur : une erreur interne est survenue lors de la suppression.');
          console.error('Réponse HTML du serveur:', response.data);
        } else {
          alert('Erreur serveur inconnue.');
        }
      } else if (error.request) {
        alert('Erreur réseau ou pas de réponse du serveur');
      } else {
        alert('Erreur lors de la configuration de la requête');
      }
    } else if (error instanceof Error) {
      alert(`Erreur inattendue : ${error.message}`);
    } else {
      alert('Une erreur inconnue est survenue');
      console.error(error);
    }
  }
};



  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    });
  };
  
  return (
    <div className="space-y-6 mt-16">
      {successMessage && (
        <div className="p-3 mb-4 text-green-800 bg-green-100 rounded">
          {successMessage}
        </div>
      )}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2 ">Gestion des patients</h3>
          <p className="text-gray-600">Créer, modifier et gérer le contact de vos patients</p>
        </div>

        <Button
          variant="primary"
          icon={<Plus size={18} />}
          onClick={() => navigate('/dashboard/patients/add')}
        >
          Nouveau patient
        </Button>
      </div>
    <Card className="w-full"> 
      <div className="flex flex-col md:flex-row gap-2 mb-6">
        <Input
          placeholder="Rechercher un patient..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          icon={<Search size={18} />}
          fullWidth
          className="md:max-w-full"
        />

        <Select
          options={[
            { value: 'all', label: 'Statut' },
            { value: 'actif', label: 'Actif' },
            { value: 'inactif', label: 'Inactif' }
          ]}
          value={statusFilter}
          onChange={setStatusFilter}
          className="w-full md:w-48"
        />
      </div>

      <div className={selectedPatient ? 'p-0' : 'p-4'}>
        {/* ... tout le contenu de la page sauf la modale ... */}
      </div>

      {filteredPatients.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <UserPlus size={48} className="mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun patient trouvé</h3>
          <p className="text-gray-500">Aucun patient ne correspond à vos critères de recherche.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3  gap-8">
          {filteredPatients.map((patient) => (
            <Card key={patient.id} className="overflow-hidden transition-colors duration-300 
            bg-white hover:bg-blue-50 hover:shadow-lg cursor-pointer">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <Avatar
                      size="lg"
                      alt={`${patient.prenom} ${patient.nom}`}
                      src={patient.avatar ?? (patient.photo ?? undefined) ?? '/default-avatar.png'}


                    />
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">
                        {patient.prenom.toUpperCase()} {patient.nom}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Né(e) le {formatDate(patient.date_naissance)}
                      </p>
                    </div>
                  </div>
                  <Badge variant={patient.statut === 'actif' ? 'success' : 'warning'}>
                    {patient.statut === 'actif' ? 'Actif' : 'Inactif'}
                  </Badge>
                </div>

                <div className="space-y-3 mb-4 pb-4 border-b border-gray-200">
                  <div className="flex items-center text-sm text-gray-600">
                    <Phone size={16} className="mr-2 text-gray-400" />
                    {patient.telephone}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail size={16} className="mr-2 text-gray-400" />
                    {patient.email}
                  </div>
                  {patient.adresse && (
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin size={16} className="mr-2 text-gray-400" />
                      {patient.adresse}
                    </div>
                  )}
                </div>

               

                <div className="mt-6 flex flex-col items-center space-y-2 sm:flex-row sm:justify-evenly sm:space-x-2 sm:space-y-0">
                  <Button 
                    className="self-start sm:self-auto"
                    variant="ghost" 
                    size="sm"
                    icon={<Eye size={16} />}
                    aria-label="Voir"
                    onClick={() => setSelectedPatient(patient)}
                  >
                    {/* Voir */}
                  </Button>
                  <Button 
                    className="self-start sm:self-auto"
                    variant="ghost" 
                    size="sm"
                    icon={<Edit size={16} />}
                    aria-label="Modifier"
                    onClick={() => navigate('/dashboard/patients/add', { state: { patient } })}
                  >
                    {/* Modifier */}
                  </Button>
                  <Button 
                    className="self-start sm:self-auto"
                    variant="ghost" 
                    size="sm"
                    icon={<Trash2 size={16} />}
                    aria-label="Supprimer"
                    onClick={() => handleDeletePatient(patient.id)}
                  >
                    {/* Supprimer */}
                  </Button>
                </div>

              </div>
            </Card>
          ))}
        </div>
      )}

{selectedPatient && (
  <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl relative">
      <button
        onClick={() => setSelectedPatient(null)}
        className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-2xl"
        aria-label="Fermer"
      >
        ✕
      </button>
      <div className="flex flex-col md:flex-row md:space-x-8">
        <div className="flex-shrink-0 flex justify-center mb-6 md:mb-0">
          <img
            src={selectedPatient.photo || selectedPatient.avatar || '/default-avatar.png'}
            alt={`Photo de ${selectedPatient.prenom} ${selectedPatient.nom}`}
            className="w-40 h-40 rounded-xl object-cover border"
          />
        </div>
        <div className="flex-1 space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">
            {selectedPatient.nom.toUpperCase()} {selectedPatient.prenom}
          </h2>
          <div className="text-gray-500 text-sm space-y-1">
          <div className="flex items-center gap-1">
            <Calendar size={16} />
            <span>Né(e) le {formatDate(selectedPatient.date_naissance)}</span>
          </div>
          {selectedPatient.ville_naissance && (
            <div className="flex items-center gap-1">
              <MapPin className="mr-2 text-gray-400" size={16} />
              <span> {selectedPatient.ville_naissance}</span>
            </div>
          )}
        </div>

          <div className='flex items-center gap-2 mt-1'>
          <Badge variant={selectedPatient.statut === 'actif' ? 'success' : 'warning'}>
            {selectedPatient.statut === 'actif' ? 'Actif' : 'Inactif'}
          </Badge>
          {selectedPatient.sexe && (
              <Badge variant="secondary">
                 {selectedPatient.sexe === 'F' ? 'Féminin' : selectedPatient.sexe === 'M' ? 'Masculin' : selectedPatient.sexe}
              </Badge>
              
            )}
          </div>

          <div className="pt-4 space-y-3 text-gray-700">
          <p className="flex items-center">
              <Phone className="mr-2 text-gray-400" size={16} /> {selectedPatient.telephone}
            </p>
            {selectedPatient.telephone_secondaire && (
              <p className="flex items-center">
                <Smartphone className="mr-2 text-gray-400" size={16} /> {selectedPatient.telephone_secondaire}
              </p>
            )}

            <p className="flex items-center">
              <Mail className="mr-2 text-gray-400" size={16} /> {selectedPatient.email}
            </p>
            {selectedPatient.adresse && (
              <p className="flex items-center">
                <MapPin className="mr-2 text-gray-400" size={16} /> {selectedPatient.adresse}
              </p>
            )}
            
            
            
          </div>
        </div>
      </div>
    </div>
  </div>
)}

      </Card>

    </div>
    
    
  );
};


export default Patients;