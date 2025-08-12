import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Upload, Camera, X } from 'lucide-react';
import { Card } from '../../components/ui-ortho/Card';
import { Input } from '../../components/ui-ortho/Input';
import { Button } from '../../components/ui-ortho/Button';
import { Select } from '../../components/ui-ortho/Select';
import { Avatar } from '../../components/ui-ortho/Avatar';
import { getCSRFToken } from '../../utils/csrf';
import { patientService } from '../../services/patientService';
export const AddPatient: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const editingPatient = location.state?.patient || null;

  const [formData, setFormData] = useState({
    nom: editingPatient?.nom || '',
    prenom: editingPatient?.prenom || '',
    date_naissance: editingPatient?.date_naissance || '',
    ville_naissance: editingPatient?.ville_naissance || '',
    sexe: editingPatient?.sexe || 'M',
    email: editingPatient?.email || '',
    telephone1: editingPatient?.telephone || '',
    telephone2: editingPatient?.telephone_secondaire || '',
    adresse: editingPatient?.adresse || '',
    actif: editingPatient?.statut === 'actif' || true,
    photo: null as File | null,
  });

  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    // Si modification et une URL d'image est dispo (à adapter selon API)
    if (editingPatient?.photo_url) {
      setPhotoPreview(editingPatient.photo_url);
    }
  }, [editingPatient]);

  const validatePhone = (phone: string) => /^\d{10}$/.test(phone) || phone === '';

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setFormData((prev) => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!formData.nom) newErrors.nom = "Le nom est requis";
    if (!formData.prenom) newErrors.prenom = "Le prénom est requis";
    if (!formData.date_naissance) newErrors.date_naissance = "La date de naissance est requise";
    if (!formData.email) newErrors.email = "L'email est requis";
    if (!formData.telephone1) newErrors.telephone1 = "Le téléphone principal est requis";
    if (!formData.sexe) newErrors.sexe = "Le sexe est requis";
    if (!validatePhone(formData.telephone1)) newErrors.telephone1 = "Le numéro doit contenir 10 chiffres";
    if (formData.telephone2 && !validatePhone(formData.telephone2)) newErrors.telephone2 = "Le numéro doit contenir 10 chiffres";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = "Format d'email invalide";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const payload = new FormData();
    payload.append('prenom', formData.prenom);
    payload.append('nom', formData.nom);
    payload.append('date_naissance', formData.date_naissance);
    payload.append('ville_naissance', formData.ville_naissance);
    payload.append('sexe', formData.sexe);
    payload.append('email', formData.email);
    payload.append('telephone', formData.telephone1);
    payload.append('telephone_secondaire', formData.telephone2);
    payload.append('adresse', formData.adresse);
    payload.append('statut', formData.actif ? 'actif' : 'inactif');
    if (formData.photo) payload.append('photo', formData.photo);
      try {
        if (editingPatient) {
          await patientService.updatePatient(editingPatient.id.toString(), payload);
          navigate('/dashboard/patients', { state: { successMessage: 'Patient modifié avec succès' } });
        } else {
          await patientService.createPatient(payload);
          navigate('/dashboard/patients', { state: { successMessage: 'Patient ajouté avec succès' } });
        }
      } catch (error: any) {
        alert('Erreur lors de la sauvegarde : ' + (error.message || error));
      }
    };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner une image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("L'image ne doit pas dépasser 5MB.");
      return;
    }

    setFormData(prev => ({ ...prev, photo: file }));
    const reader = new FileReader();
    reader.onload = (e) => setPhotoPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6 mt-16">
      <div className="flex items-center gap-4">
        <Button variant="ghost" icon={<ArrowLeft size={18} />} onClick={() => navigate('/dashboard/patients')}>
          Retour
        </Button>
        <h3 className="text-xl font-semibold text-gray-900">
          {editingPatient ? 'Modifier le patient' : 'Nouveau patient'}
        </h3>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="p-6 space-y-6" encType="multipart/form-data">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Informations personnelles</h3>

          {/* Avatar */}
          <div className="flex flex-col items-center space-y-4 p-6 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-700">Photo du patient</h4>

            <div className="relative">
              <Avatar
                src={photoPreview || undefined}
                alt="Aperçu"
                size="lg"
                className="w-24 h-24"
              />
              {photoPreview && (
                <button
                  type="button"
                  onClick={() => {
                    setPhotoPreview('');
                    setFormData(prev => ({ ...prev, photo: null }));
                  }}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex flex-col items-center space-y-2">
              <input
                type="file"
                id="photo-upload"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                icon={<Camera size={16} />}
                onClick={() => document.getElementById('photo-upload')?.click()}
              >
                {photoPreview ? 'Changer la photo' : 'Ajouter une photo'}
              </Button>
              <p className="text-xs text-gray-500 text-center">JPG, PNG, GIF • Max 5MB</p>
            </div>
          </div>

          {/* Infos texte */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Nom" name="nom" value={formData.nom} onChange={handleInputChange} error={errors.nom} required />
            <Input label="Prénom" name="prenom" value={formData.prenom} onChange={handleInputChange} error={errors.prenom} required />
            <Input label="Date de naissance" type="date" name="date_naissance" value={formData.date_naissance} onChange={handleInputChange} error={errors.date_naissance} required />
            <Input label="Ville de naissance" name="ville_naissance" value={formData.ville_naissance} onChange={handleInputChange} />
            <Select className="w-full"              label={
                <>
                  Sexe
                </>
              }
              name="sexe"
              value={formData.sexe}
              onChange={(value) => setFormData((prev) => ({ ...prev, sexe: value }))}
              options={[
                { value: 'M', label: 'Masculin' },
                { value: 'F', label: 'Féminin' },
              ]}
              error={errors.sexe}
              required
              fullWidth  // 🟢 Important pour occuper toute la largeur de la colonne
            />
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Contact</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Email" name="email" type="email" value={formData.email} onChange={handleInputChange} error={errors.email} required />
              <Input label="Téléphone principal" name="telephone1" value={formData.telephone1} onChange={handleInputChange} error={errors.telephone1} required />
              <Input label="Téléphone secondaire" name="telephone2" value={formData.telephone2} onChange={handleInputChange} error={errors.telephone2} />
              <div className="md:col-span-2">
                <label htmlFor="adresse" className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                <textarea
                  id="adresse"
                  name="adresse"
                  rows={3}
                  value={formData.adresse}
                  onChange={handleInputChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:outline-none"
                  //placeholder="Adresse complète"
                />
              </div>
            </div>
          </div>

          {/* Statut */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Statut</h3>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="actif"
                name="actif"
                checked={formData.actif}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="actif" className="ml-2 block text-sm text-gray-900">
                Patient actif
              </label>
            </div>
          </div>

          {/* Boutons */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <Button variant="outline" type="button" onClick={() => navigate('/dashboard/patients')}>
              Annuler
            </Button>
            <Button type="submit" variant="primary">
              Enregistrer
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddPatient;
