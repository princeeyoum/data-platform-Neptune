/**
 * CATALOGUE DES TABLEAUX DE BORD (rapports Power BI) affichés dans le portail.
 *
 * Parcours : entité → ses directions → les tableaux de bord d'une direction → le tableau
 * de bord. Chaque ligne du catalogue est un tableau de bord :
 *
 *   {
 *     entite: 'no',              // clé de l'entité (src/donnees/entites.js)
 *     direction: 'dcg',          // clé de la direction (src/donnees/organisation.js) ;
 *                                // à omettre pour un tableau de bord de toute l'entité
 *                                // (rangé sous « Vue d'ensemble »)
 *     cle: 'budget',             // unique dans sa direction ; adresse :
 *                                // /entite/no/dcg/budget
 *     titre: { fr: 'Suivi budgétaire', en: 'Budget tracking' },
 *     espace: '',                // identifiant de l'espace de travail Power BI
 *     rapport: '',               // identifiant du rapport
 *     lien: '',                  // OU lien d'intégration (prototype, voir plus bas)
 *   }
 *
 * Deux façons de relier un tableau de bord à Power BI :
 *
 * 1. Intégration « pour votre organisation » (production) : `espace` et `rapport`, lus dans
 *    l'adresse du rapport ouvert dans Power BI :
 *      https://app.powerbi.com/groups/<espace>/reports/<rapport>/…
 *    Le portail affiche le rapport avec le jeton de la personne connectée avec Microsoft
 *    (inscription d'application Entra ID nécessaire, voir README).
 *
 * 2. Lien d'intégration (prototype, sans inscription d'application) : `lien`, l'adresse
 *    donnée par Power BI dans Fichier › Incorporer le rapport :
 *    - « Site web ou portail » (https://app.powerbi.com/reportEmbed?reportId=…&autoAuth=true
 *      &ctid=…) : chaque personne se connecte à Power BI dans le cadre du rapport et le voit
 *      avec ses droits ; c'est le lien à privilégier ;
 *    - « Publier sur le web » (https://app.powerbi.com/view?r=…) : rapport PUBLIC, visible
 *      par quiconque a le lien, sans connexion ; jamais pour des données confidentielles.
 *    Le lien est affiché pour tous, compte de démonstration compris.
 *
 * Sans `lien` ni identifiants, le portail affiche le tableau de bord « Bientôt disponible ».
 *
 * MAQUETTE : une « Synthèse » par entité et un tableau de bord FICTIF par direction
 * (`fictif(entite, direction)`, titre selon la direction), tous sans identifiants. Pour un
 * vrai rapport, remplacer la ligne `fictif(…)` par un objet complet comme ci-dessus.
 * Ajouter un tableau de bord = ajouter une ligne.
 *
 * Le catalogue ne donne aucun droit : chacun voit le rapport avec SES droits Power BI
 * (accès à l'espace ou à l'application, sécurité par ligne).
 */
import { organisationDe } from 'src/donnees/organisation'

/** Rubrique (et segment d'adresse) des tableaux de bord sans direction : toute l'entité. */
export const VUE_ENSEMBLE = 'ensemble'

// ---------- Maquette : tableaux de bord fictifs, sans identifiants Power BI ----------
const A_RELIER = { espace: '', rapport: '' }

/** Titre du tableau de bord fictif de chaque direction. */
const TITRES_FICTIFS = {
  dag: { fr: 'Moyens généraux', en: 'General services' },
  daj: { fr: 'Suivi juridique', en: 'Legal tracking' },
  dai: { fr: 'Plan d’audit', en: 'Audit plan' },
  dco: { fr: 'Ventes et opérations', en: 'Sales and operations' },
  dcg: { fr: 'Suivi budgétaire', en: 'Budget tracking' },
  ddr: { fr: 'Développement du réseau', en: 'Network development' },
  df: { fr: 'Pilotage financier', en: 'Financial management' },
  dit: { fr: 'Services informatiques', en: 'IT services' },
  drh: { fr: 'Effectifs et masse salariale', en: 'Headcount and payroll' },
  dsp: { fr: 'Indicateurs stratégiques', en: 'Strategic indicators' },
  dt: { fr: 'Exploitation technique', en: 'Technical operations' },
  pe: { fr: 'Activité Petro Express', en: 'Petro Express activity' },
}

const synthese = (entite) => ({
  entite,
  cle: 'synthese',
  titre: { fr: 'Synthèse', en: 'Overview' },
  ...A_RELIER,
})

const fictif = (entite, direction) => ({
  entite,
  direction,
  cle: 'principal',
  titre: TITRES_FICTIFS[direction],
  ...A_RELIER,
})

export const RAPPORTS = [
  // ---------- Neptune Oil ----------
  synthese('no'),
  fictif('no', 'dag'),
  fictif('no', 'daj'),
  fictif('no', 'dai'),
  fictif('no', 'dco'),
  fictif('no', 'dcg'),
  fictif('no', 'ddr'),
  fictif('no', 'df'),
  fictif('no', 'dit'),
  fictif('no', 'drh'),
  fictif('no', 'dsp'),
  fictif('no', 'dt'),
  fictif('no', 'pe'),

  // ---------- PSL ----------
  synthese('psl'),
  fictif('psl', 'dco'),
  fictif('psl', 'dt'),
  fictif('psl', 'df'),

  // ---------- ABC Finance ----------
  synthese('abc'),
  fictif('abc', 'df'),
  fictif('abc', 'daj'),
  fictif('abc', 'dai'),

  // ---------- CTF ----------
  synthese('ctf'),
  fictif('ctf', 'dt'),
  fictif('ctf', 'dco'),
  fictif('ctf', 'drh'),

  // ---------- TITIMA SA ----------
  synthese('tit'),
  fictif('tit', 'dt'),
  fictif('tit', 'dco'),
  fictif('tit', 'df'),

  // ---------- Maithé Food ----------
  synthese('mai'),
  {
    entite: 'mai',
    direction: 'dg',
    cle: 'ventes',
    titre: { fr: 'Statistique des ventes', en: 'Sales statistics' },
    espace: '7dc3c816-fadd-4671-9e50-7928d087c056',
    rapport: '4241958e-7bee-4129-aebe-727e547901c6',
    // Prototype : lien « Site web ou portail » (à retirer une fois l'inscription Entra ID faite)
    lien: 'https://app.powerbi.com/reportEmbed?reportId=4241958e-7bee-4129-aebe-727e547901c6&autoAuth=true&ctid=41f703ef-5d36-43ba-901e-d9d6c90a5abd',
  },
  fictif('mai', 'dco'),
  fictif('mai', 'df'),
  fictif('mai', 'drh'),
]

/** Rubrique d'un tableau de bord : sa direction, ou la vue d'ensemble. */
const rubriqueDe = (rapport) => rapport.direction ?? VUE_ENSEMBLE

/** Tous les tableaux de bord d'une entité. */
export const rapportsDe = (entite) => RAPPORTS.filter((r) => r.entite === entite)

/**
 * Rubriques de l'espace d'une entité, dans l'ordre d'affichage : la vue d'ensemble (si elle
 * a des tableaux de bord), puis TOUTES les directions de l'organisation, même sans tableau
 * de bord pour l'instant.
 * @returns {{ cle: string, sigle?: string, couleur?: string, rapports: object[] }[]}
 */
export const rubriquesDe = (entite) => {
  const rapports = rapportsDe(entite)
  const ensemble = rapports.filter((r) => !r.direction)
  return [
    ...(ensemble.length ? [{ cle: VUE_ENSEMBLE, rapports: ensemble }] : []),
    ...organisationDe(entite).directions.map((d) => ({
      ...d,
      rapports: rapports.filter((r) => r.direction === d.cle),
    })),
  ]
}

/** Une rubrique d'après sa clé (direction ou vue d'ensemble), ou undefined. */
export const rubriqueParCle = (entite, cle) => rubriquesDe(entite).find((r) => r.cle === cle)

/** Un tableau de bord d'après son entité, sa rubrique et sa clé, ou undefined. */
export const rapportDe = (entite, rubrique, cle) =>
  RAPPORTS.find((r) => r.entite === entite && rubriqueDe(r) === rubrique && r.cle === cle)

/** Le tableau de bord s'affiche-t-il par un lien d'intégration (prototype) ? */
export const parLien = (rapport) => Boolean(rapport.lien)

/** Le tableau de bord est-il relié à Power BI (lien d'intégration ou identifiants) ? */
export const estRelie = (rapport) => parLien(rapport) || Boolean(rapport.espace && rapport.rapport)

/** Titre du tableau de bord dans la langue demandée (français à défaut). */
export const titreRapport = (rapport, langue) => rapport.titre[langue] ?? rapport.titre.fr
