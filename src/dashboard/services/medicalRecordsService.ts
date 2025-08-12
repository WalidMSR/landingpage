import { apiClient } from './api';
import { Patient } from '../types/index';
export interface MedicalRecord {
id: string;
  date_creation?: string | null; // Format ISO string date
  patient: Patient;
  liste_troubles?: string[];  trouble?: string | null;
  description?: string | null;
  profession_scolarite?: string | null;
  personnes_presentes?: string | null;
  motif_consultation?: string | null;
  orientation_orthophonie?: string | null;
  probleme_principal?: string | null;
  date_debut_difficultes?: string | null; // Format ISO string date
  tentatives_remediation?: string | null;

  // --- Cadre familial et social ---
  nom_pere?: string | null;
  age_pere?: number | null;
  groupe_sanguin_pere?: string | null;
  nom_mere?: string | null;
  age_mere?: number | null;
  groupe_sanguin_mere?: string | null;
  profession_mere?: string | null;
  profession_pere?: string | null;
  telephone_parents?: string | null;
  lien_parental?: string | null;
  
  situation_familiale?: 'parents_ensemble' | 'parents_separes' | 'famille_recomposee' | 'autre' | null;
  situation_familiale_autre?: string | null;

  personnes_quotidien?: 'parents_ensemble' | 'mere_seule' | 'pere_seul' | 'autre' | null;

  antecedents_familiaux?: string | null;
  fratrie?: string | null;
  rang_enfant?: string | null;
  langues_quotidien?: string | null;
  langues_maison?: string | null;
  langue_maternelle?: string | null;
  mode_garde?: string | null;

  // --- Antécédents médicaux ---
  grossesse_desiree?: boolean | null;
  sexe_desire?: boolean | null;
  type_grossesse?: string | null;
  precisions_grossesse?: string | null;
  maladies_grossesse?: string | null;
  medicaments_grossesse?: string | null;
  suivi_medical_grossesse?: boolean | null;
  duree_grossesse?: string | null;

  accouchement_a_terme?: boolean | null;
  mode_accouchement?: 'voie_basse' | 'cesarienne' | null;
  deroulement_accouchement?: 'facile' | 'difficile' | 'provoque' | null;

  couleur_bebe_naissance?: string | null;
  cri_naissance?: 'present' | 'faible' | 'absent' | null;
  sourire_social?: boolean | null;
  poids_naissance?: number | null; // en grammes
  taille_naissance?: number | null; // en cm
  perimetre_cranien?: number | null; // en cm

  complications_neonatales?: boolean | null;
  sejour_couveuse?: boolean | null;
  motif_couveuse?: string | null;
  hospitalisation_apres_naissance?: boolean | null;
  precisions_hospitalisation?: string | null;

  etat_mere_apres_accouchement?: 'bonne' | 'fatiguee' | 'depression' | null;
  duree_sejour_maternite?: string | null;

  alimentation_bebe?: 'allaitement_maternel' | 'mixte' | 'biberon' | null;
  frequence_tolérance_alimentation?: string | null;
  sommeil_bebe?: 'calme' | 'agite' | 'reveils_frequents' | 'endormissement_difficile' | null;
  heures_sommeil_estimees?: string | null;

  interventions_medicales?: boolean | null;
  precisions_interventions?: string | null;

  // --- Développement psychomoteur ---
  sourire_social_age?: string | null;
  tenue_tete_age?: string | null;
  assise_autonome_age?: string | null;
  marche_age?: string | null;
  proprete_age?: string | null;
  motricite_fine_age?: string | null;

  // --- Développement du langage ---
  premiers_babillages?: boolean | null;
  premiers_babillages_age?: string | null;
  apparition_premiers_mots?: boolean | null;
  apparition_premiers_mots_age?: string | null;
  assemblage_deux_mots?: boolean | null;
  assemblage_deux_mots_age?: string | null;
  comprehension_verbale?: boolean | null;
  comprehension_verbale_niveau?: 'normale' | 'retardee' | null;
  expression_verbale?: boolean | null;
  expression_verbale_niveau?: 'mots_isoles' | 'phrases_simples' | 'absente' | null;
  intelligibilite?: 'bonne' | 'moyenne' | 'faible' | null;
  gestes_compensation?: boolean | null;
  interet_communication?: boolean | null;
  langage_actuel?: 'compréhensible' | 'peu_clair' | 'absence_langage' | null;
  langues_exposition?: string | null;

  // --- Comportement / Socialisation ---
  contact_visuel?: 'bon' | 'faible' | null;
  relations_sociales?: 'normales' | 'reduites' | 'absentes' | null;
  jeu_symbolique?: boolean | null;
  frequence_interactions_enfants?: boolean | null;
  qualite_echanges?: string | null;
  comportements_particuliers?: string | null;

  // --- Scolarité ---
  etablissement_frequente?: string | null;
  niveau_actuel?: string | null;
  difficultes_signalees?: string | null;
  aesh_accompagnement?: boolean | null;

  // --- Santé générale ---
  antecedents_medicaux?: string | null;
  orl?: string | null;
  neurologiques?: string | null;
  allergies?: boolean | null;
  asthme?: boolean | null;
  epilepsie?: boolean | null;
  autres_maladies?: string | null;
  medicament_actuel?: string | null;

  /* examen_complementaire?: string | null; // Chemin du fichier d'examen complémentaire
  examen_complementaire_date?: string | null; // Date de l'examen complémentaire
  examen_complementaire_description?: string | null; // Description de l'examen complémentaire

  lettre_orientation?: string | null; // Chemin du fichier de lettre d'orientation
  lettre_orientation_date?: string | null; // Date de la lettre d'orientation
  lettre_orientation_description?: string | null; // Description de la lettre d'orientation 
  //  ils sont redondants (ou à réserver uniquement à un usage single file). a redéfinir!!!*/

  orthophoniste?: string | null; // Nom de l'orthophoniste


}

export interface MedicalFile {
  id: string;
  name: string;
  file: string;
  file_type: 'image' | 'document' | 'audio' | 'video';
  description: string;
  uploaded_by: string;
  uploaded_at: string;
}

export interface MedicalRecordCreateData {
  patient: string;
  record_type: 'initial' | 'followup' | 'evaluation' | 'treatment';
  title: string;
  content: string;
  diagnosis?: string;
  treatment_plan?: string;
}

export interface MedicalRecordFilters {
  patient?: string;
  record_type?: string;
  search?: string;
  page?: number;
  page_size?: number;
}

class MedicalRecordsService {
  private endpoint = '/dossiers/';

  async getMedicalRecords(filters: MedicalRecordFilters = {}): Promise<MedicalRecord[]> {
    try {
      const response = await apiClient.get<MedicalRecord[]>(this.endpoint, { params: filters });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getMedicalRecord(id: string): Promise<MedicalRecord> {
    try {
      const response = await apiClient.get<MedicalRecord>(`${this.endpoint}${id}/`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async createMedicalRecord(data: MedicalRecord): Promise<MedicalRecord> {
    try {
      const response = await apiClient.post<MedicalRecord>(this.endpoint, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async updateMedicalRecord(id: string, data: Partial<MedicalRecordCreateData>): Promise<MedicalRecord> {
    try {
      const response = await apiClient.patch<MedicalRecord>(`${this.endpoint}${id}/`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async deleteMedicalRecord(id: string): Promise<void> {
    try {
      await apiClient.delete(`${this.endpoint}${id}/`);
    } catch (error) {
      throw error;
    }
  }

  async uploadFile(
    recordId: string,
    file: File,
    description: string = '',
    type_upload: 'examen' | 'lettre'  // Ajout du type ici
  ): Promise<MedicalFile> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('description', description);
      formData.append('type_upload', type_upload);   // important pour backend
  
      const response = await apiClient.post<MedicalFile>(`${this.endpoint}${recordId}/upload-file/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
  
      return response.data;
    } catch (error) {
      throw error;
    }
  }
  
// Add the deleteFile method
async deleteFile(fileId: number): Promise<void> {
  try {
    await apiClient.delete(`/api/files/${fileId}`);
  } catch (error) {
    console.error('Error deleting file:', error);
    throw error;
  }
}
  async downloadRecord(id: string): Promise<void> {
    try {
      const response = await fetch(`${this.endpoint}${id}/download/`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('access_token')}`,
        },
      });

      if (!response.ok) throw new Error('Erreur lors du téléchargement');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dossier-medical-${id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);

    } catch (error: any) {
      throw new Error(error.message || 'Erreur lors du téléchargement du dossier');
    }
  }

  async getPatientRecords(patientId: string): Promise<MedicalRecord[]> {
    return this.getMedicalRecords({ patient: patientId });
  }
}

export const medicalRecordsService = new MedicalRecordsService();