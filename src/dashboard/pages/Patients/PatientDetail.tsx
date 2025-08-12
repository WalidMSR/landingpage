import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Mail, Phone, MapPin, Calendar, ArrowLeft } from 'lucide-react';
import { Card } from '../../components/ui-ortho/Card';
import { Badge } from '../../components/ui-ortho/Badge';
import { Button } from '../../components/ui-ortho/Button';

interface Patient {
  id: string;
  prenom: string;
  nom: string;
  date_naissance: string;
  ville_naissance?: string;
  sexe: 'M' | 'F' | string;
  email: string;
  telephone: string;
  telephone_secondaire?: string;
  adresse?: string;
  statut: 'actif' | 'inactif' | string;
  photo?: string | null;
  createdAt?: string;
  avatar?: string;
}

export const PatientDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPatient() {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`/api/patients/${id}/`, {
          credentials: 'include',
          headers: { 'Accept': 'application/json' },
        });

        if (!response.ok) {
          throw new Error(`Erreur HTTP : ${response.status}`);
        }

        const data = await response.json();
        setPatient(data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    }

    fetchPatient();
  }, [id]);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

  if (loading) return <p className="text-center mt-10">Chargement...</p>;
  if (error) return <p className="text-center mt-10 text-red-500">Erreur : {error}</p>;
  if (!patient) return <p className="text-center mt-10 text-gray-500">Patient introuvable.</p>;

  return (
    <div className="max-w-4xl mx-auto mt-8 px-4">
      <Button
        variant="ghost"
        icon={<ArrowLeft size={18} />}
        onClick={() => navigate(-1)}
        className="mb-6"
      >
        Retour
      </Button>

      <Card className="p-6">
        <div className="bg-white rounded-2xl shadow-2xl max-w-lg md:max-w-2xl w-full mx-auto p-0 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50">
            <div className="flex items-center gap-3">
              <img
                src={patient.photo || patient.avatar || '/default-avatar.png'}
                alt={`Photo de ${patient.prenom}`}
                className="w-16 h-16 rounded-full object-cover border"
              />
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{patient.nom.toUpperCase()} {patient.prenom}</h2>
                <p>Sexe : {patient.sexe === 'F' ? 'Féminin' : patient.sexe === 'M' ? 'Masculin' : patient.sexe}</p>
                <p>Ville de naissance : {patient.ville_naissance || 'Non renseignée'}</p>
                <p>Patient depuis le {patient.createdAt ? formatDate(patient.createdAt) : 'date inconnue'}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant={patient.statut === 'actif' ? 'success' : 'warning'}>
                    {patient.statut === 'actif' ? 'Actif' : 'Inactif'}
                  </Badge>
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Calendar size={14} /> Né(e) le {formatDate(patient.date_naissance)}
                  </span>
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              icon={<ArrowLeft size={20} />}
              onClick={() => navigate(-1)}
              className="ml-2"
              title="Retour"
              aria-label="Fermer"
            />
          </div>

          {/* Infos détaillées */}
          <div className="p-6 space-y-3 text-gray-800">
            <div className="flex items-center text-[15px]">
              <Phone className="mr-2 text-blue-600" size={17} /> {patient.telephone}
            </div>
            {patient.telephone_secondaire && (
              <div className="flex items-center text-[15px]">
                <Phone className="mr-2 text-blue-600" size={17} /> {patient.telephone_secondaire}
              </div>
            )}
            <div className="flex items-center text-[15px]">
              <Mail className="mr-2 text-blue-600" size={17} /> {patient.email}
            </div>
            {patient.adresse && (
              <div className="flex items-center text-[15px]">
                <MapPin className="mr-2 text-blue-600" size={17} /> {patient.adresse}
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};
