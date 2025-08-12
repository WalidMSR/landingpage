// import React from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import { Card } from '../../components/ui-ortho/Card';
// import { Button } from '../../components/ui-ortho/Button';

// export const EvaluationReportDetail: React.FC = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const report = location.state?.report; 

//   if (!report) {
//     return (
//       <div className="max-w-xl mx-auto mt-20">
//         <Card>
//           <div className="p-10 text-center">
//             <h2 className="text-2xl mb-4">Aucun rapport à afficher</h2>
//             <Button variant="outline" onClick={() => navigate(-1)}>
//               Retour
//             </Button>
//           </div>
//         </Card>
//       </div>
//     );
//   }

//   // Helpers
//   const val = (v: any) => 
//     v !== undefined && v !== null && v !== '' ? v : <span className="text-gray-400">-</span>;

//   // Détection
//   const isInitial = !!report.comportement_bilan || !!report.seances;
//   const isTrimestriel = report.type === 'trimestriel' || report.type === 'tableau' || report.type === 'lettre' || !!report.contenu_lettre;

//   // --- Affichage principal ---
//   return (
//     <div className="max-w-4xl mx-auto my-10">
//       <Card>
//         <div className="p-8 space-y-6">
//           <Button variant="ghost" onClick={() => navigate(-1)}>
//             &larr; Retour à la liste
//           </Button>

//           <h1 className="text-2xl font-bold mb-4">Détail du rapport</h1>
          
//           <section className="mb-6">
//             <div><b>Patient :</b> {report.patient ? `${report.patient.prenom} ${report.patient.nom}` : '-'}</div>
//             <div><b>Date :</b> {report.created_at ? new Date(report.created_at).toLocaleDateString('fr-FR') : '-'}</div>
//             <div><b>Type :</b> {val(report.type)}</div>
//             <div><b>Statut :</b> {val(report.statut)}</div>
//             <div><b>Résumé :</b> {val(report.contenu_lettre || report.contenu)}</div>
//           </section>

//           {/* BILAN INITIAL */}
//           {isInitial && (
//             <section>
//               <h2 className="mt-8 text-lg font-semibold mb-3">Bilan initial</h2>
//               <div className="grid md:grid-cols-2 gap-x-6 gap-y-2">
//                 <div><b>Comportement bilan :</b> {val(report.comportement_bilan)}</div>
//                 <div><b>Résultats analyse :</b> {val(report.resultats_analyse)}</div>
//                 <div><b>Diagnostic orthophonique :</b> {val(report.diagnostic_orthophonique)}</div>
//                 <div><b>Conclusion :</b> {val(report.conclusion)}</div>
//                 <div><b>Protocole thérapeutique :</b> {val(report.protocole_therapeutique)}</div>
//                 <div><b>Nombre séances recommandées :</b> {val(report.nombre_seances_recommandees)}</div>
//                 <div><b>Contenu :</b> {val(report.contenu)}</div>  
//                 <div><b>Statut :</b> {val(report.statut)}</div>
    
//                 <div className="my-4" />

//                 {/* Séances */}
//                 {Array.isArray(report.seances) && report.seances.length > 0 && (
//                   <div>
//                     <h3 className="font-semibold mb-2">Compte-rendu des séances</h3>
//                     <table className="w-full border text-sm">
//                       <thead>
//                         <tr className="bg-gray-50">
//                           <th className="p-2 border">N°</th>
//                           <th className="p-2 border">Date</th>
//                           <th className="p-2 border">Tests utilisés</th>
//                           <th className="p-2 border">Résultats</th>
//                           <th className="p-2 border">Comportement</th>
//                           {/* Facultatif: colonne pour les fichiers de test si tu veux afficher un lien */}
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {report.seances.map((s: any, idx: number) => (
//                           <tr key={idx} className="even:bg-gray-50">
//                             <td className="p-2 border">{idx + 1}</td>
//                             <td className="p-2 border">{val(s.date)}</td>
//                             <td className="p-2 border">{val(s.tests_utilises)}</td>
//                             <td className="p-2 border">{val(s.resultats)}</td>
//                             <td className="p-2 border">{val(s.comportement)}</td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 )}

//               </div>
//               <div className="my-4" />
//               {/* Séances */}
//               {Array.isArray(report.seances) && report.seances.length > 0 && (
//                 <div>
//                   <h3 className="font-semibold mb-2">Compte-rendu des séances</h3>
//                   <table className="w-full border text-sm">
//                     <thead>
//                       <tr className="bg-gray-50">
//                         <th className="p-2 border">N°</th>
//                         <th className="p-2 border">Date</th>
//                         <th className="p-2 border">Tests utilisés</th>
//                         <th className="p-2 border">Résultats</th>
//                         <th className="p-2 border">Comportement</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {report.seances.map((s: any, idx: number) => (
//                         <tr key={idx} className="even:bg-gray-50">
//                           <td className="p-2 border">{idx + 1}</td>
//                           <td className="p-2 border">{val(s.date)}</td>
//                           <td className="p-2 border">{val(s.tests_utilises)}</td>
//                           <td className="p-2 border">{val(s.resultats)}</td>
//                           <td className="p-2 border">{val(s.comportement)}</td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               )}
//             </section>
//           )}

//           {/* TRIMESTRIEL */}
//           {isTrimestriel && (
//             <section>
//               <h2 className="mt-8 text-lg font-semibold mb-3">Évaluation trimestrielle</h2>
//               <div className="mb-2"><b>Type:</b> {val(report.type === 'tableau' ? 'Tableau' : 'Lettre')}</div>
//               {report.type === 'lettre' &&
//                 <div className="mb-4"><b>Lettre :</b> <pre className="whitespace-pre-wrap bg-gray-100 rounded p-2">{val(report.contenu_lettre)}</pre></div>
//               }
//               {report.type === 'tableau' && Array.isArray(report.lignes) && (
//                 <div>
//                   <h3 className="font-semibold mb-2">Tableau d'évaluation</h3>
//                   <table className="w-full border text-sm">
//                     <thead>
//                       <tr className="bg-gray-50">
//                         <th className="p-2 border">Critère</th>
//                         <th className="p-2 border">Évaluation</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {report.lignes.map((line: any, idx: number) => (
//                         <tr key={idx} className="even:bg-gray-50">
//                           <td className="p-2 border">{val(line.label)}</td>
//                           <td className="p-2 border">{val(line.value)}</td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               )}
//             </section>
//           )}
          
//           {/* DEBUG fallback si structure inconnue */}
//           {!isInitial && !isTrimestriel && (
//             <section>
//               <h2 className="text-lg font-semibold my-4">Informations supplémentaires</h2>
              
//             </section>
//           )}
//         </div>
//       </Card>
//     </div>
//   );
// };

// export default EvaluationReportDetail;


import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui-ortho/Card';
import { Button } from '../../components/ui-ortho/Button';
import { User, BookOpen, ArrowLeft } from 'lucide-react';

const InfoItem: React.FC<{ label: string; value?: any }> = ({ label, value }) => (
  <div>
    <div className="text-sm font-medium text-gray-600">{label}</div>
    <div className="text-gray-900">{value ?? <span className="text-gray-400">-</span>}</div>
  </div>
);

const Section: React.FC<{ title: string; icon?: React.ReactNode; children: React.ReactNode }> = ({
  title,
  icon,
  children,
}) => (
  <section className="mb-8">
    <div className="flex items-center gap-2 mb-4">
      {icon}
      <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
    </div>
    <div>{children}</div>
  </section>
);

export const EvaluationReportDetail: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const report = location.state?.report;

  if (!report) {
    return (
      <div className="max-w-xl mx-auto mt-20">
        <Card>
          <div className="p-10 text-center">
            <h2 className="text-2xl mb-4">Aucun rapport à afficher</h2>
            <Button variant="outline" onClick={() => navigate(-1)}>
              Retour
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const val = (v: any) =>
    v !== undefined && v !== null && v !== '' ? v : <span className="text-gray-400">-</span>;

  const isInitial = !!report.comportement_bilan || !!report.seances;
  const isTrimestriel =
    report.type === 'trimestriel' ||
    report.type === 'tableau' ||
    report.type === 'lettre' ||
    !!report.contenu_lettre;

  return (
    <div className="max-w-4xl mx-auto my-10 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          icon={<ArrowLeft size={18} />}
          onClick={() => navigate(-1)}
        >
          Retour
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Détail du rapport</h1>
      </div>

      {/* Informations générales */}
      <Section title="Informations générales" icon={<User size={20} />}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 ml-4">
          <InfoItem label="Patient" value={report.patient ? `${report.patient.prenom} ${report.patient.nom}` : null} />
          <InfoItem label="Date de création" value={report.created_at ? new Date(report.created_at).toLocaleDateString('fr-FR') : null} />
          <InfoItem label="Statut" value={val(report.statut)} />
        </div>
      </Section>

      {/* Détails de l'évaluation */}
      <Section title="Détails de l’évaluation" icon={<BookOpen size={20} />}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-4">
          <InfoItem label="Résumé" value={val(report.contenu_lettre || report.contenu)} />
          <InfoItem label="Type" value={val(report.type)} />
        </div>

        {isInitial && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 ml-4">
              <InfoItem label="Comportement bilan" value={val(report.comportement_bilan)} />
              <InfoItem label="Résultats analyse" value={val(report.resultats_analyse)} />
              <InfoItem label="Diagnostic orthophonique" value={val(report.diagnostic_orthophonique)} />
              <InfoItem label="Conclusion" value={val(report.conclusion)} />
              <InfoItem label="Protocole thérapeutique" value={val(report.protocole_therapeutique)} />
              <InfoItem label="Nombre de séances recommandées" value={val(report.nombre_seances_recommandees)} />
            </div>
          </>
        )}
      </Section>

      {/* Compte-rendu des séances */}
      {Array.isArray(report.seances) && report.seances.length > 0 && (
        <Section title="Compte-rendu des séances" icon={<BookOpen size={20} />}>
          <div className="space-y-6">
            {report.seances.map((seance: any, idx: number) => (
              <Card key={idx} className="p-4 bg-gray-50 border border-gray-200">
                <h4 className="text-blue-800 font-semibold mb-3">Séance {idx + 1}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InfoItem label="Date" value={val(seance.date)} />
                  <InfoItem label="Tests utilisés" value={val(seance.tests_utilises)} />
                  <InfoItem label="Résultats" value={val(seance.resultats)} />
                  <InfoItem label="Comportement" value={val(seance.comportement)} />
                </div>
              </Card>
            ))}
          </div>
        </Section>
      )}
      {/* Évaluation trimestrielle */}
      {isTrimestriel && (
  <Section title="Évaluation trimestrielle" icon={<BookOpen size={20} />}>
    <div className="mb-2">
      <b>Type :</b> {val(report.type === 'tableau' ? 'Tableau' : 'Lettre')}
    </div>
    {report.type === 'lettre' && (
      <div className="mb-4">
        <b>Lettre :</b>
        <pre className="whitespace-pre-wrap bg-gray-100 rounded p-2">{val(report.contenu_lettre)}</pre>
      </div>
    )}
    {report.type === 'tableau' && Array.isArray(report.lignes) && (
      <div>
        <h3 className="font-semibold mb-2">Tableau d'évaluation</h3>
        <table className="w-full border text-sm">
          <thead>
            <tr className="bg-gray-50">
              <th className="p-2 border">Critère</th>
              <th className="p-2 border">Évaluation</th>
            </tr>
          </thead>
          <tbody>
            {report.lignes.map((line: any, idx: number) => (
              <tr key={idx} className="even:bg-gray-50">
                <td className="p-2 border">{val(line.label)}</td>
                <td className="p-2 border">{val(line.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </Section>
)}

      {/* Retour */}
      <div className="flex justify-center pt-6">
        <Button
          variant="outline"
          icon={<ArrowLeft size={18} />}
          onClick={() => navigate(-1)}
        >
          Retour aux évaluations
        </Button>
      </div>
    </div>
  );
};

export default EvaluationReportDetail;
