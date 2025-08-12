import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, User, Phone, Mail, MapPin, Calendar,
  FileText, Download, Send, Edit, Trash2, Plus,
  Heart, Brain, Eye, Activity, BookOpen, Users,
  Home, Baby, Stethoscope, AlertCircle
} from 'lucide-react';
import { Card } from '../../components/ui-ortho/Card';
import { Button } from '../../components/ui-ortho/Button';
import { Badge } from '../../components/ui-ortho/Badge';
import { Avatar } from '../../components/ui-ortho/Avatar';
import { DossierMedical } from '../../types';
import { TroubleItem } from '../../types'
import { medicalRecordsService } from '../../services/medicalRecordsService';

// Composant pour afficher un item d’info label/value avec icône optionnelle
const InfoItem: React.FC<{
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}> = ({ label, value, icon, className = '' }) => (
  <div className={`flex items-start gap-3 py-2 ${className}`}>
    {icon && (
      <div className="flex-shrink-0 mt-1 text-gray-400">
        {icon}
      </div>
    )}
    <div className="flex-1 min-w-0">
      <dt className="text-sm font-medium text-gray-600 mb-1">{label}</dt>
      <dd className="text-sm text-gray-900">
        {value ?? <span className="text-gray-400 italic">Non renseigné</span>}
      </dd>
    </div>
  </div>
);

// Section avec titre, icône, et contenu
const Section: React.FC<{
  title: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}> = ({ title, children, icon, className = '' }) => (
  <Card className={`mb-6 ${className}`}>
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6 pb-3 border-b border-gray-200">
        {icon && (
          <div className="p-2 bg-blue-100 rounded-lg">
            <div className="text-blue-600">{icon}</div>
          </div>
        )}
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      </div>
      <dl className="space-y-1">{children}</dl>
    </div>
  </Card>
);


export const DossierMedicalDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [dossier, setDossier] = useState<DossierMedical | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    const loadDossier = async () => {
      if (!id) {
        setError('ID du dossier médical manquant');
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        // Utiliser le service qui utilise apiClient en interne
        const data = await medicalRecordsService.getMedicalRecord(id);
        setDossier(data);
        setError(null);
      } catch (err: any) {
        console.error(err);
        // Tu peux extraire un message plus précis ici
        setError('Erreur lors du chargement du dossier médical.');
      } finally {
        setLoading(false);
      }
    };
    loadDossier();
  }, [id]);
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement du dossier médical...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="p-8 text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={32} className="text-red-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Erreur</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button variant="outline" onClick={() => navigate(-1)}>
            Retour
          </Button>
        </Card>
      </div>
    );
  }

  if (!dossier) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="p-8 text-center max-w-md">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Dossier introuvable</h3>
          <p className="text-gray-600 mb-4">Le dossier médical demandé n'existe pas.</p>
          <Button variant="outline" onClick={() => navigate(-1)}>
            Retour
          </Button>
        </Card>
      </div>
    );
  }

  const p = dossier.patient;
  
  // Assure qu'on ne casse rien si l'API renvoie des champs optionnels
  return (
    <div className="space-y-6">
      {/* Header avec navigation */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          icon={<ArrowLeft size={18} />}
          onClick={() => navigate(-1)}
        >
          Retour
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Dossier médical</h1>
      </div>

      {/* En-tête patient : design pro */}
      <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
  <div className="p-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
      {/* Colonne gauche : Avatar + Infos identités */}
      <div className="flex items-center gap-4 justify-center md:justify-start">
        <Avatar
          src={p.photo ?? undefined}
          alt={`${p.prenom} ${p.nom}`}
          className="w-20 h-20"
        />
        <div>
          <h2 className="text-2xl font-bold text-blue-900 mb-2">
            {p.nom?.toUpperCase()} {p.prenom}
          </h2>
          <div className="space-y-1 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>
                Né(e) le {p.date_naissance ? new Date(p.date_naissance).toLocaleDateString('fr-FR') : '-'}
              </span>
            </div>
            {p.email && (
              <div className="flex items-center gap-2">
                <Mail size={16} />
                <span>{p.email}</span>
              </div>
            )}
            {p.telephone && (
              <div className="flex items-center gap-2">
                <Phone size={16} />
                <span>{p.telephone}</span>
              </div>
            )}
            {p.adresse && (
              <div className="flex items-center gap-2">
                <MapPin size={16} />
                <span>{p.adresse}</span>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Colonne droite : Badge/statut */}
      <div className="flex flex-col items-center md:items-end justify-center gap-2 min-h-[80px]">
        <Badge variant={p.statut === 'actif' ? 'success' : 'warning'}>
          {p.statut === 'actif' ? 'Actif' : 'Inactif'}
        </Badge>
        {dossier.liste_troubles && dossier.liste_troubles.length > 0 ? (
          dossier.liste_troubles.map((trouble: string) => (
            <Badge key={trouble} variant="info" className="mr-2">
              {trouble}
            </Badge>
          ))
        ) : (
          dossier.trouble && (
            <Badge variant="info">{dossier.trouble}</Badge>
          )
        )}

      </div>
    </div>
  </div>
</Card>


      {/* Actions du dossier */}
      {/* <Card>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions du dossier</h3>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" icon={<Eye size={18} />}>Voir le PDF</Button>
            <Button variant="outline" icon={<Download size={18} />}>Télécharger</Button>
            <Button variant="outline" icon={<Send size={18} />}>Envoyer</Button>
            <Button variant="outline" icon={<Edit size={18} />}>Modifier</Button>
            <Button variant="outline" icon={<Plus size={18} />}>Ajouter fichier</Button>
            <Button variant="danger" icon={<Trash2 size={18} />}>Supprimer</Button>
          </div>
        </div>
      </Card> */}

      {/* Synthèse */}
      <Section title="Synthèse du dossier médical" icon={<FileText size={20} />}>
        <div className="grid grid-cols-1 md:grid-cols-3 sm:grid-cols-1 gap-4">
          <InfoItem
            label="Date d'ouverture"
            value={dossier.date_creation ? new Date(dossier.date_creation).toLocaleDateString('fr-FR') : '-'}
            icon={<Calendar size={16} />}
          />
          <InfoItem
            label="Trouble principal"
            value={dossier.trouble || '-'}
            icon={<Brain size={16} />}
          />
          <InfoItem
            label="Description"
            value={dossier.description || '-'}
            icon={<FileText size={16} />}
          />
        </div>
      </Section>


      {/* Informations générales */}
      <Section title="Informations générales" icon={<User size={20} />}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InfoItem label="Profession / Scolarité" value={dossier.profession_scolarite? `${dossier.profession_scolarite}` : undefined} />
          <InfoItem label="Personnes présentes à l'entretien" value={dossier.personnes_presentes? `${dossier.personnes_presentes}` : undefined} />
          <InfoItem label="Orientation vers l'orthophonie" value={dossier.orientation_orthophonie? `${dossier.orientation_orthophonie}` : undefined} />
          <InfoItem label="Date d'apparition des difficultés" value={dossier.date_debut_difficultes? `${dossier.date_debut_difficultes}` : undefined} />
          <InfoItem label="Motif de consultation" value={dossier.motif_consultation? `${dossier.motif_consultation}` : undefined} icon={<Stethoscope size={16} />} />
          <InfoItem label="Problème principal (par les parents)" value={dossier.probleme_principal? `${dossier.probleme_principal}` : undefined} />
          <InfoItem label="Tentatives de remédiation" value={dossier.tentatives_remediation? `${dossier.tentatives_remediation}` : undefined} />
        </div>
      </Section>


      {/* Cadre familial et social */}
      <Section title="Cadre familial et social" icon={<Home size={20} />}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3 pb-2 border-b border-gray-200">Père</h4>
            <InfoItem label="Nom" value={dossier.nom_pere ? `${dossier.nom_pere}` : undefined} />
            <InfoItem label="Âge" value={dossier.age_pere ? `${dossier.age_pere} ans` : undefined} />
            <InfoItem label="Groupe sanguin" value={dossier.groupe_sanguin_pere ? `${dossier.groupe_sanguin_pere} ` : undefined} />
            <InfoItem label="Profession" value={dossier.profession_pere} />
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-3 pb-2 border-b border-gray-200">Mère</h4>
            <InfoItem label="Nom" value={dossier.nom_mere} />
            <InfoItem label="Âge" value={dossier.age_mere ? `${dossier.age_mere} ans` : undefined} />
            <InfoItem label="Groupe sanguin" value={dossier.groupe_sanguin_mere ? `${dossier.groupe_sanguin_mere} ` : undefined} />
            <InfoItem label="Profession" value={dossier.profession_mere} />
          </div>
        </div>
        <div className = "grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-gray-200">
          <InfoItem label="Téléphone des parents" value={dossier.telephone_parents ? `${dossier.telephone_parents}` : undefined} />
          <InfoItem label="Lien de parenté entre les parents" value={dossier.lien_parental ? `${dossier.lien_parental} ` : undefined} />
          <InfoItem label="Situation familiale actuelle" value={dossier.situation_familiale ? `${dossier.situation_familiale}` : undefined} />
          <InfoItem label="Avec qui l’enfant vit-il au quotidien ?" value={dossier.personnes_quotidien ? `${dossier.personnes_quotidien} ` : undefined} />
          <InfoItem label="Rang de l’enfant dans la fratrie" value={dossier.rang_enfant ? `${dossier.rang_enfant} ` : undefined} />
          <InfoItem label="Langue(s) parlée(s) au quotidien" value={dossier.langues_quotidien ? `${dossier.langues_quotidien} ` : undefined} />
          <InfoItem label="Langue(s) utilisées à la maison" value={dossier.langues_maison ? `${dossier.langues_maison} ` : undefined} />
          <InfoItem label="Langue maternelle" value={dossier.langue_maternelle ? `${dossier.langue_maternelle} ` : undefined} />
          <InfoItem label="Mode de garde actuel ou passé" value={dossier.mode_garde ? `${dossier.mode_garde} ` : undefined} />
          <InfoItem label="Fratrie (prénoms et âges)" value={dossier.fratrie ? `${dossier.fratrie} ` : undefined} />
          <InfoItem label="Antécédents familiaux de maladies génétiques ou handicaps" value={dossier.antecedents_familiaux ? `${dossier.antecedents_familiaux} ` : undefined} />
        </div>
      </Section>

      {/* Antécédents médicaux & naissance */}
      <Section title="Grossesse, naissance & période néonatale" icon={<Baby size={20} />}>
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <InfoItem label="Grossesse désirée" value={dossier.grossesse_desiree === true ? 'Oui' : dossier.grossesse_desiree === false ? 'Non' : undefined} />
    <InfoItem label="Sexe désiré" value={dossier.sexe_desire === true ? 'Oui' : dossier.sexe_desire === false ? 'Non' : undefined} />
    <InfoItem label="Type de grossesse" value={dossier.type_grossesse || undefined} />
    <InfoItem label="Précisions sur la grossesse" value={dossier.precisions_grossesse || undefined} />
    <InfoItem label="Maladies durant la grossesse" value={dossier.maladies_grossesse || undefined} />
    <InfoItem label="Médicaments pendant la grossesse" value={dossier.medicaments_grossesse || undefined} />
    <InfoItem label="Suivi médical de la grossesse" value={dossier.suivi_medical_grossesse === true ? 'Oui' : dossier.suivi_medical_grossesse === false ? 'Non' : undefined} />
    <InfoItem label="Durée de grossesse" value={dossier.duree_grossesse || undefined} />
    <InfoItem label="Accouchement à terme" value={dossier.accouchement_a_terme === true ? 'Oui' : dossier.accouchement_a_terme === false ? 'Non' : undefined} />
    <InfoItem label="Mode d'accouchement" value={
      dossier.mode_accouchement === 'voie_basse' ? 'Voie basse' :
      dossier.mode_accouchement === 'cesarienne' ? 'Césarienne' : undefined
    } />
    <InfoItem label="Déroulement de l’accouchement" value={
      dossier.deroulement_accouchement === 'facile' ? 'Facile' :
      dossier.deroulement_accouchement === 'difficile' ? 'Difficile' :
      dossier.deroulement_accouchement === 'provoque' ? 'Provoqué' : undefined
    } />
    <InfoItem label="Couleur du bébé à la naissance" value={dossier.couleur_bebe_naissance || undefined} />
    <InfoItem label="Cri à la naissance" value={
      dossier.cri_naissance === 'present' ? 'Présent' :
      dossier.cri_naissance === 'faible' ? 'Faible' :
      dossier.cri_naissance === 'absent' ? 'Absent' : undefined
    } />
    <InfoItem label="Sourire social" value={dossier.sourire_social === true ? 'Oui' : dossier.sourire_social === false ? 'Non' : undefined} />
    <InfoItem label="Poids à la naissance" value={dossier.poids_naissance ? `${dossier.poids_naissance} g` : undefined} />
    <InfoItem label="Taille à la naissance" value={dossier.taille_naissance ? `${dossier.taille_naissance} cm` : undefined} />
    <InfoItem label="Périmètre crânien" value={dossier.perimetre_cranien ? `${dossier.perimetre_cranien} cm` : undefined} />
    <InfoItem label="Complications néonatales" value={dossier.complications_neonatales === true ? 'Oui' : dossier.complications_neonatales === false ? 'Non' : undefined} />
    <InfoItem label="Séjour en couveuse" value={dossier.sejour_couveuse === true ? 'Oui' : dossier.sejour_couveuse === false ? 'Non' : undefined} />
    <InfoItem label="Motif séjour en couveuse" value={dossier.motif_couveuse || undefined} />
    <InfoItem label="Hospitalisation après naissance" value={dossier.hospitalisation_apres_naissance === true ? 'Oui' : dossier.hospitalisation_apres_naissance === false ? 'Non' : undefined} />
    <InfoItem label="Précisions hospitalisation" value={dossier.precisions_hospitalisation || undefined} />
    <InfoItem label="État de la mère après accouchement" value={
      dossier.etat_mere_apres_accouchement === 'bonne' ? 'Bonne' :
      dossier.etat_mere_apres_accouchement === 'fatiguee' ? 'Fatiguée' :
      dossier.etat_mere_apres_accouchement === 'depression' ? 'Dépression' : undefined
    } />
    <InfoItem label="Durée du séjour maternité" value={dossier.duree_sejour_maternite || undefined} />
    <InfoItem label="Type d’alimentation du bébé" value={
      dossier.alimentation_bebe === 'allaitement_maternel' ? 'Allaitement maternel' :
      dossier.alimentation_bebe === 'mixte' ? 'Mixte' :
      dossier.alimentation_bebe === 'biberon' ? 'Biberon' : undefined
    } />
    <InfoItem label="Tolérance à l’alimentation" value={dossier.frequence_tolérance_alimentation || undefined} />
    <InfoItem label="Qualité du sommeil du bébé" value={
      dossier.sommeil_bebe === 'calme' ? 'Calme' :
      dossier.sommeil_bebe === 'agite' ? 'Agité' :
      dossier.sommeil_bebe === 'reveils_frequents' ? 'Réveils fréquents' :
      dossier.sommeil_bebe === 'endormissement_difficile' ? 'Endormissement difficile' : undefined
    } />
    <InfoItem label="Heures de sommeil estimées" value={dossier.heures_sommeil_estimees || undefined} />
    <InfoItem label="Antécédents d’interventions médicales" value={dossier.interventions_medicales === true ? 'Oui' : dossier.interventions_medicales === false ? 'Non' : undefined} />
    <InfoItem label="Précisions interventions" value={dossier.precisions_interventions || undefined} />
  </div>
</Section>

      

      {/* Développement psychomoteur */}
      <Section title="Âge des acquisitions psychomotrices" icon={<Activity size={20} />}>
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <InfoItem
      label="Âge du sourire social"
      value={dossier.sourire_social_age || undefined}
    />
    <InfoItem
      label="Âge acquisition de la tenue de tête"
      value={dossier.tenue_tete_age || undefined}
    />
    <InfoItem
      label="Âge acquisition de l’assise autonome"
      value={dossier.assise_autonome_age || undefined}
    />
    <InfoItem
      label="Âge acquisition de la marche"
      value={dossier.marche_age || undefined}
    />
    <InfoItem
      label="Âge acquisition de la propreté"
      value={dossier.proprete_age || undefined}
    />
    <InfoItem
      label="Âge acquisition de la motricité fine"
      value={dossier.motricite_fine_age || undefined}
    />
  </div>
</Section>


      {/* Développement du langage */}
      <Section title="Développement du langage" icon={<Brain size={20} />}>
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <InfoItem
      label="Premiers babillages"
      value={
        dossier.premiers_babillages === true ? "Oui"
        : dossier.premiers_babillages === false ? "Non"
        : undefined
      }
    />
    <InfoItem label="Âge des premiers babillages" value={dossier.premiers_babillages_age || undefined} />
    <InfoItem
      label="Apparition des premiers mots"
      value={
        dossier.apparition_premiers_mots === true ? "Oui"
        : dossier.apparition_premiers_mots === false ? "Non"
        : undefined
      }
    />
    <InfoItem label="Âge des premiers mots" value={dossier.apparition_premiers_mots_age || undefined} />
    <InfoItem
      label="Assemblage de deux mots"
      value={
        dossier.assemblage_deux_mots === true ? "Oui"
        : dossier.assemblage_deux_mots === false ? "Non"
        : undefined
      }
    />
    <InfoItem label="Âge assemblage deux mots" value={dossier.assemblage_deux_mots_age || undefined} />
    <InfoItem
      label="Compréhension verbale"
      value={
        dossier.comprehension_verbale === true ? "Oui"
        : dossier.comprehension_verbale === false ? "Non"
        : undefined
      }
    />
    <InfoItem
      label="Niveau de compréhension verbale"
      value={
        dossier.comprehension_verbale_niveau === "normale"
          ? "Normale"
          : dossier.comprehension_verbale_niveau === "retardee"
          ? "Retardée"
          : undefined
      }
    />
    <InfoItem
      label="Expression verbale"
      value={
        dossier.expression_verbale === true ? "Oui"
        : dossier.expression_verbale === false ? "Non"
        : undefined
      }
    />
    <InfoItem
      label="Niveau d'expression verbale"
      value={
        dossier.expression_verbale_niveau === "mots_isoles"
          ? "Mots isolés"
          : dossier.expression_verbale_niveau === "phrases_simples"
          ? "Phrases simples"
          : dossier.expression_verbale_niveau === "absente"
          ? "Absente"
          : undefined
      }
    />
    <InfoItem
      label="Intelligibilité"
      value={
        dossier.intelligibilite === "bonne"
          ? "Bonne"
          : dossier.intelligibilite === "moyenne"
          ? "Moyenne"
          : dossier.intelligibilite === "faible"
          ? "Faible"
          : undefined
      }
    />
    <InfoItem
      label="Gestes de compensation"
      value={
        dossier.gestes_compensation === true ? "Oui"
        : dossier.gestes_compensation === false ? "Non"
        : undefined
      }
    />
    <InfoItem
      label="Intérêt pour la communication"
      value={
        dossier.interet_communication === true ? "Oui"
        : dossier.interet_communication === false ? "Non"
        : undefined
      }
    />
    <InfoItem
      label="Langage actuel"
      value={
        dossier.langage_actuel === "compréhensible"
          ? "Compréhensible"
          : dossier.langage_actuel === "peu_clair"
          ? "Peu clair"
          : dossier.langage_actuel === "absence_langage"
          ? "Absence de langage"
          : undefined
      }
    />
    <InfoItem label="Langues d'exposition" value={dossier.langues_exposition || undefined} />
  </div>
</Section>


      {/* Comportement et socialisation */}
     <Section title="Comportement et socialisation" icon={<Users size={20} />}>
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <InfoItem
      label="Contact visuel"
      value={
        dossier.contact_visuel === "bon"
          ? "Bon"
          : dossier.contact_visuel === "faible"
          ? "Faible"
          : undefined
      }
    />
    <InfoItem
      label="Relations sociales"
      value={
        dossier.relations_sociales === "normales"
          ? "Normales"
          : dossier.relations_sociales === "reduites"
          ? "Réduites"
          : dossier.relations_sociales === "absentes"
          ? "Absentes"
          : undefined
      }
    />
    <InfoItem
      label="Jeu symbolique"
      value={
        dossier.jeu_symbolique === true
          ? "Oui"
          : dossier.jeu_symbolique === false
          ? "Non"
          : undefined
      }
    />
    <InfoItem
      label="Fréquence des interactions avec les enfants"
      value={
        dossier.frequence_interactions_enfants === true
          ? "Fréquentes"
          : dossier.frequence_interactions_enfants === false
          ? "Peu fréquentes"
          : undefined
      }
    />
    <InfoItem
      label="Qualité des échanges"
      value={dossier.qualite_echanges || undefined}
    />
    <InfoItem
      label="Comportements particuliers"
      value={dossier.comportements_particuliers || undefined}
    />
  </div>
</Section>


      {/* Scolarité */}
      <Section title="Scolarité" icon={<BookOpen size={20} />}>
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <InfoItem
      label="Établissement fréquenté"
      value={dossier.etablissement_frequente || undefined}
    />
    <InfoItem
      label="Niveau actuel"
      value={dossier.niveau_actuel || undefined}
    />
    <InfoItem
      label="Difficultés signalées"
      value={dossier.difficultes_signalees || undefined}
    />
    <InfoItem
      label="Accompagnement AESH"
      value={
        dossier.aesh_accompagnement === true
          ? "Oui"
          : dossier.aesh_accompagnement === false
          ? "Non"
          : undefined
      }
    />
  </div>
</Section>


      {/* Santé générale */}
      <Section title="Santé générale" icon={<Stethoscope size={20} />}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <InfoItem
            label="Antécédents médicaux"
            value={dossier.antecedents_medicaux || undefined}
          />
          <InfoItem
            label="Antécédents ORL"
            value={dossier.orl || undefined}
          />
          <InfoItem
            label="Antécédents neurologiques"
            value={dossier.neurologiques || undefined}
          />
          <InfoItem
            label="Allergies connues"
            value={
              dossier.allergies === true
                ? "Oui"
                : dossier.allergies === false
                ? "Non"
                : undefined
            }
          />
          <InfoItem
            label="Asthme"
            value={
              dossier.asthme === true
                ? "Oui"
                : dossier.asthme === false
                ? "Non"
                : undefined
            }
          />
          <InfoItem
            label="Épilepsie"
            value={
              dossier.epilepsie === true
                ? "Oui"
                : dossier.epilepsie === false
                ? "Non"
                : undefined
            }
          />
          <InfoItem
            label="Autres maladies"
            value={dossier.autres_maladies || undefined}
          />
          <InfoItem
            label="Médicament(s) actuel(s)"
            value={dossier.medicament_actuel || undefined}
          />
        </div>
      </Section>
      {/* troubleshooting */}

      {/* troubleshooting */}
      {dossier.liste_troubles && dossier.liste_troubles.length > 0 && (
        <Section title="Liste des Troubles" icon={<Brain size={20} />}>
          <div className="space-y-4">
            {dossier.liste_troubles.map((troubleType: string, index: number) => (
              <Card key={index} className="p-4 bg-gray-50 border border-gray-200 rounded">
                <h4 className="font-semibold text-lg mb-2">{`Trouble ${index + 1} : ${troubleType}`}</h4>

                {troubleType === 'Dyslexie' && dossier.dyslexie_info && (
                  <>
                    <p><strong>Gravité :</strong> {dossier.dyslexie_info.gravite_Dyslexi || '-'}</p>
                    <p><strong>Observations :</strong> {dossier.dyslexie_info.observations || '-'}</p>
                  </>
                )}

                {troubleType === 'Bégaiement' && dossier.begaiement_info && (
                  <>
                    <p><strong>Type:</strong> {dossier.begaiement_info.type_begaiement || '-'}</p>
                    <p><strong>Fréquence des blocages:</strong> {dossier.begaiement_info.frequence_begaiement || '-'}</p>
                  </>
                )}

                {troubleType === 'Retard de parole' && dossier.retard_parole_info && (
                  <>
                    <p><strong>Type de retard:</strong> {dossier.retard_parole_info.type_retard || '-'}</p>
                    <p><strong>Fréquence:</strong> {dossier.retard_parole_info.frequence_retard ?? '-'}</p>
                  </>
                )}

                {troubleType === 'Retard de langage' && dossier.retard_langage_info && (
                  <>
                    <p><strong>Type:</strong> {dossier.retard_langage_info.type_retard || '-'}</p>
                    <p><strong>Fréquence:</strong> {dossier.retard_langage_info.frequence_retard ?? '-'}</p>
                  </>
                )}

                {/* Ajoute ici d’autres troubles selon données disponibles */}
              </Card>
            ))}
          </div>
        </Section>
      )}




      {/* Remarques complémentaires */}
      {dossier.remarques_complementaires && (
        <Section title="Remarques complémentaires" icon={<FileText size={20} />}>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-gray-900">{dossier.remarques_complementaires}</p>
          </div>
        </Section>
      )}

      {/* Actions finales */}
      <div className="flex justify-center pt-6">
        <Button
          variant="outline"
          icon={<ArrowLeft size={18} />}
          onClick={() => navigate(-1)}
          
        >
          Retour aux dossiers
        </Button>
      </div>
    </div>
  );
};

