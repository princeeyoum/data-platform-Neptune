/**
 * CATALOGUE DES RAPPORTS POWER BI affichés dans le portail.
 *
 *   {
 *     cle: 'no-synthese',        // unique ; adresse du rapport : /rapport/no-synthese
 *     entite: 'no',              // clé de l'entité (src/donnees/entites.js)
 *     titre: { fr: 'Synthèse', en: 'Overview' },
 *     espace: '',                // identifiant de l'espace de travail Power BI
 *     rapport: '',               // identifiant du rapport
 *   }
 *
 * ÉBAUCHE : une entrée par entité, sans identifiants. Le portail les affiche
 * « Bientôt disponible ». Pour relier un vrai rapport, renseigner `espace` et `rapport`
 * (et ajuster le titre) : aucun autre fichier n'est à modifier. Ajouter un rapport =
 * ajouter une ligne.
 *
 * Les deux identifiants se lisent dans l'adresse du rapport ouvert dans Power BI :
 *   https://app.powerbi.com/groups/<espace>/reports/<rapport>/…
 *
 * Le catalogue ne donne aucun droit : chacun voit le rapport avec SES droits Power BI
 * (accès à l'espace ou à l'application, sécurité par ligne).
 */

export const RAPPORTS = [
  {
    cle: 'no-synthese',
    entite: 'no',
    titre: { fr: 'Synthèse', en: 'Overview' },
    espace: '',
    rapport: '',
  },
  {
    cle: 'psl-synthese',
    entite: 'psl',
    titre: { fr: 'Synthèse', en: 'Overview' },
    espace: '',
    rapport: '',
  },
  {
    cle: 'abc-synthese',
    entite: 'abc',
    titre: { fr: 'Synthèse', en: 'Overview' },
    espace: '',
    rapport: '',
  },
  {
    cle: 'ctf-synthese',
    entite: 'ctf',
    titre: { fr: 'Synthèse', en: 'Overview' },
    espace: '',
    rapport: '',
  },
  {
    cle: 'tit-synthese',
    entite: 'tit',
    titre: { fr: 'Synthèse', en: 'Overview' },
    espace: '',
    rapport: '',
  },
  {
    cle: 'mai-synthese',
    entite: 'mai',
    titre: { fr: 'Synthèse', en: 'Overview' },
    espace: '',
    rapport: '',
  },
]

/** Rapports d'une entité, dans l'ordre du catalogue. */
export const rapportsDe = (entite) => RAPPORTS.filter((r) => r.entite === entite)

/** Rapport d'après sa clé, ou undefined. */
export const rapportParCle = (cle) => RAPPORTS.find((r) => r.cle === cle)

/** Le rapport est-il relié à Power BI (ses deux identifiants sont renseignés) ? */
export const estRelie = (rapport) => Boolean(rapport.espace && rapport.rapport)

/** Titre du rapport dans la langue demandée (français à défaut). */
export const titreRapport = (rapport, langue) => rapport.titre[langue] ?? rapport.titre.fr
