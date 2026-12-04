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
 *     public: { fr: 'Contrôle de gestion', en: '…' },  // facultatif : à qui il s'adresse,
 *                                                      // affiché sous le titre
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
 * RÉELS : les rapports de Maithé Food (entité sans directions : son espace les présente
 * directement, avec le public visé sous le titre).
 *
 * MAQUETTE : une « Synthèse » par entité et un tableau de bord FICTIF par direction
 * (`fictif(entite, direction)`, titre selon la direction), tous sans identifiants. Pour un
 * vrai rapport, remplacer la ligne `fictif(…)` par un objet complet comme ci-dessus.
 * Ajouter un tableau de bord = ajouter une ligne. L'ordre des lignes est libre : le portail
 * présente les tableaux de bord par ordre alphabétique, dans la langue choisie.
 *
 * Le catalogue ne donne aucun droit : chacun voit le rapport avec SES droits Power BI
 * (accès à l'espace ou à l'application, sécurité par ligne).
 */
// Import relatif : ce catalogue est aussi lu par le Worker Cloudflare (worker/index.js)
import { organisationDe } from './organisation.js'

/** Rubrique (et segment d'adresse) des tableaux de bord sans direction : toute l'entité. */
export const VUE_ENSEMBLE = 'ensemble'

// ---------- Rapports réels ----------
/** Annuaire Microsoft (Entra ID) du Groupe, qui héberge les rapports Power BI. */
const ANNUAIRE = '41f703ef-5d36-43ba-901e-d9d6c90a5abd'

/** Lien « Site web ou portail » d'un rapport (prototype, en attendant l'inscription Entra ID). */
const lienSecurise = (rapport) =>
  `https://app.powerbi.com/reportEmbed?reportId=${rapport}&autoAuth=true&ctid=${ANNUAIRE}`

/** Espace de travail Power BI de Maithé Food. */
const ESPACE_MAITHE = '7dc3c816-fadd-4671-9e50-7928d087c056'

/** Rapport de Maithé Food (toute l'entité : elle n'a pas encore de directions). */
const maithe = (cle, rapport, titre, publicVise) => ({
  entite: 'mai',
  cle,
  titre,
  public: publicVise,
  espace: ESPACE_MAITHE,
  rapport,
  lien: lienSecurise(rapport),
})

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
  maithe(
    'ventes',
    '4241958e-7bee-4129-aebe-727e547901c6',
    { fr: 'Pilotage des ventes', en: 'Sales management' },
    { fr: 'Direction générale', en: 'General management' },
  ),
  maithe(
    'marges',
    '20c7f887-5c02-450e-8b8b-8767390f5f70',
    { fr: 'Marges et facturation', en: 'Margins and invoicing' },
    { fr: 'Contrôle de gestion', en: 'Management control' },
  ),
  maithe(
    'reseau',
    'a7a5a6da-2de2-470c-90c2-c8f0d2c6b13c',
    { fr: 'Performance du réseau', en: 'Network performance' },
    { fr: 'Développement réseau', en: 'Network development' },
  ),
  maithe(
    'suivi-quotidien',
    '907ca62c-76ee-4d55-8cd4-f87fb6e9ee4b',
    { fr: 'Suivi quotidien et anomalies', en: 'Daily monitoring and anomalies' },
    { fr: 'Contrôleurs de gestion', en: 'Management controllers' },
  ),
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

/**
 * Entité sans directions mais avec des tableaux de bord : son espace les présente
 * directement (pas d'étape « directions »).
 */
export const espaceDirect = (entite) =>
  organisationDe(entite).directions.length === 0 && rapportsDe(entite).length > 0

/** Adresse d'entrée dans l'espace d'une entité (directement ses tableaux de bord si besoin). */
export const adresseEspace = (entite) =>
  espaceDirect(entite) ? `/entite/${entite}/${VUE_ENSEMBLE}` : `/entite/${entite}`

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

/**
 * Tableaux de bord par ordre alphabétique de leur titre dans la langue demandée (ordre de
 * cette langue : accents et majuscules ne déplacent pas un titre, « 2 » vient avant « 10 »).
 */
export const parOrdreAlphabetique = (rapports, langue) => {
  const { compare } = new Intl.Collator(langue, { sensitivity: 'base', numeric: true })
  return [...rapports].sort((a, b) => compare(titreRapport(a, langue), titreRapport(b, langue)))
}

/** À qui s'adresse le tableau de bord, dans la langue demandée (facultatif). */
export const publicRapport = (rapport, langue) =>
  rapport.public && (rapport.public[langue] ?? rapport.public.fr)
