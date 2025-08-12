export interface Patient {
  id: number;                       // Django génère un ID numérique
  cabinet?: {                       // Relation ForeignKey, on peut représenter un objet simplifié
    id: number;
    name: string;
  } | null;
  prenom: string;
  nom: string;
  date_naissance: string;           // Date en string ISO (ex: "2025-08-08")
  ville_naissance?: string;
  sexe: 'M' | 'F';                  // Correspond aux choix SEXE_CHOICES
  photo?: string | null;            // URL ou null (backend convertira ImageField en URL)
  email?: string;
  telephone?: string;
  telephone_secondaire?: string;
  adresse?: string;
  statut: 'actif' | 'inactif';     
  liste_troubles?: string[];
  trouble?: string | null;
  creationDate?: string | null;
  // Date de création du dossier, format ISO string
  // notes?: string;
  // lastVisit?: string;
  // nextAppointment?: string;
}


export interface Appointment {
  id: string;
  patientId: string;
  date: string;
  time: string;
  duration: number;
  type: 'session' | 'evaluation' | 'followup';
  status: 'scheduled' | 'completed' | 'cancelled' | 'noshow';
  notes?: string;
  cabinet?: string; // ID du cabinet
}

export interface Report {
  id: string;
  patientId: string;
  type: 'session' | 'evaluation';
  date: string;
  content: string;
  createdBy: string;
  status: 'draft' | 'completed';
  cabinet?: string; // ID du cabinet
}

export interface Invoice {
  id: string;
  patientId: string;
  date: string;
  amount: number;
  status: 'paid' | 'unpaid' | 'partial';
  items: InvoiceItem[];
  cabinet?: string; // ID du cabinet
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Cabinet {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  siret?: string;
  chef_cabinet: string; // ID du chef de cabinet
  created_at: string;
  updated_at: string;
}

export interface User {
  username?: string; // Pour compatibilité avec Django
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'admin' | 'chef_cabinet' | 'orthophoniste' | 'secretaire';
  avatar?: string;
  phone?: string;
  isActive?: boolean;
  cabinet?: string; // ID du cabinet (null pour admin)
  createdAt?: string;
  updatedAt?: string;
}

export interface Message {
  id: string;
  senderId: string;
  recipientId: string;
  content: string;
  timestamp: string;
  read: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  content: string;
  timestamp: string;
  read: boolean;
  type: 'info' | 'warning' | 'success' | 'error';
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  dueDate?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

// Types pour l'intégration Django
export interface DjangoResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface DjangoError {
  detail?: string;
  non_field_errors?: string[];
  [key: string]: string | string[] | undefined;
}

export interface PaginationParams {
  page?: number;
  page_size?: number;
  ordering?: string;
  search?: string;
}


// Types imbriqués troubles (exemples complets)

export interface DyslexieInfo {
  gravite_Dyslexi?: string | null;
  observations?: string | null;
}

export interface DysphasieInfo {
  type_dysphasie?: string | null;
  niveau_langage?: string | null;
}

export interface DyscalculieInfo {
  type_dyscalculie?: string | null;
  niveau_maths?: string | null;
}

export interface DysgraphieInfo {
  type_dysgraphie?: string | null;
  niveau_ecriture?: string | null;
}

export interface BegaiementInfo {
  type_begaiement?: string | null;
  frequence_begaiement?: number | null;
}

export interface TroubleAttentionInfo {
  duree_concentration?: number | null;
  hyperactivite?: boolean | null;
}

export interface TSAInfo {
  type_tsa?: string | null;
  niveau_autonomie?: string | null;
}

export interface TroubleDeglutitionInfo {
  type_trouble?: string | null;
  gravite?: string | null;
}

export interface RetardLangageInfo {
  type_retard?: string | null;
  frequence_retard?: number | null;
}

export interface RetardParoleInfo {
  type_retard?: string | null;
  frequence_retard?: number | null;
}

export interface TroublePragmatiqueInfo {
  type_trouble?: string | null;
  gravite?: string | null;
}

// Le type principal DossierMedical complet
export interface TroubleItem {
  
  id: number;
  type: string;
  // Champs spécifiques à chaque trouble
  // Dyslexie
  dyslexieFrequenceLecture?: string;
  dyslexieComprehension?: string;
  // Bégaiement
  begaiementFrequenceBlocage?: number;
  begaiementSituations?: string;
  // Trouble du langage (ex. retard langage)
  troubleLangageComprehension?: string;
  troubleLangageProduction?: string;
  // Dysphasie
  type_dysphasie?: string;
  niveau_langage?: string;
  // Dyscalculie
  type_dyscalculie?: string;
  niveau_maths?: string;
  // Dysgraphie
  type_dysgraphie?: string;
  niveau_ecriture?: string;
  // Dysphonie
  duree_concentration?: number;
  hyperactivite?: boolean;
  // TSA
  type_tsa?: string;
  niveau_autonomie?: string;
  // Trouble de deglutition
  type_trouble_deglutition?: string;
  gravite_deglutition?: string;

  // Retard langage
  type_retard?: string;
  frequence_retard?: number;

  // Trouble pragmatique
  type_trouble_pragmatique?: string;
  gravite_pragmatique?: string;

  // champs spécifiques pour des autres troubles ( l'ajout des autres troubles si nécessaire)

}
export interface DossierMedical {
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

  // Remarques complémentaires
  remarques_complementaires?: string | null;

  // Infos imbriquées selon troubles
  dyslexie_info?: DyslexieInfo | null;
  dysphasie_info?: DysphasieInfo | null;
  dyscalculie_info?: DyscalculieInfo | null;
  dysgraphie_info?: DysgraphieInfo | null;
  begaiement_info?: BegaiementInfo | null;
  attention_info?: TroubleAttentionInfo | null;
  tsa_info?: TSAInfo | null;
  deglutition_info?: TroubleDeglutitionInfo | null;
  retard_langage_info?: RetardLangageInfo | null;
  retard_parole_info?: RetardParoleInfo | null;
  pragmatique_info?: TroublePragmatiqueInfo | null;
}
