/**
 * ORGANISATION DU GROUPE : la Direction Générale et les directions de chaque entité
 * (niveau des directions seulement).
 *
 *   <cle de l'entité>: {
 *     directionGenerale: {
 *       parPdg: true,                  // assurée par le PDG de la Holding
 *       rattaches: ['dga', 'cabinet'], // affichés avec la Direction Générale
 *     },
 *     directions: [{ cle, sigle, couleur }],
 *   }
 *
 * Neptune Oil : reprise de l'organigramme des postes. Son Directeur Général est le
 * Président-Directeur Général de Neptune Holding Co. (une seule et même personne).
 * Une entité absente d'ici est affichée « Organisation bientôt disponible ».
 *
 * Les libellés sont traduits (src/i18n/fr.js et en.js) :
 *   organisation.directions.<cle>  et  organisation.rattaches.<cle>
 * Le sigle reste celui en usage dans le Groupe.
 */

export const ORGANISATION = {
  no: {
    directionGenerale: { parPdg: true, rattaches: ['dga', 'cabinet'] },
    directions: [
      { cle: 'dag', sigle: 'DAG', couleur: '#2563EB' },
      { cle: 'daj', sigle: 'DAJ', couleur: '#7C3AED' },
      { cle: 'dai', sigle: 'DAI', couleur: '#DB2777' },
      { cle: 'dco', sigle: 'DCO', couleur: '#EA580C' },
      { cle: 'dcg', sigle: 'DCG', couleur: '#0891B2' },
      { cle: 'ddr', sigle: 'DDR', couleur: '#16A34A' },
      { cle: 'df', sigle: 'DF', couleur: '#CA8A04' },
      { cle: 'dit', sigle: 'DIT', couleur: '#4F46E5' },
      { cle: 'drh', sigle: 'DRH', couleur: '#E11D48' },
      { cle: 'dsp', sigle: 'DSP', couleur: '#0D9488' },
      { cle: 'dt', sigle: 'DT', couleur: '#9333EA' },
      { cle: 'pe', sigle: 'PE', couleur: '#B45309' },
    ],
  },
}

const SANS_ORGANISATION = { directionGenerale: null, directions: [] }

/** Organisation d'une entité ; vide si elle n'est pas encore renseignée. */
export const organisationDe = (cle) => ORGANISATION[cle] ?? SANS_ORGANISATION
