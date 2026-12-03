/**
 * ORGANISATION DU GROUPE : les directions de chaque entité.
 *
 * Neptune Oil : reprise de l'organigramme des postes (niveau des directions seulement).
 * Les autres entités n'ont pas encore de directions renseignées : le portail affiche
 * « Organisation bientôt disponible ». Pour en ajouter, compléter DIRECTIONS[<clé de l'entité>].
 *
 * Le nom de chaque direction est traduit : organisation.directions.<cle> (src/i18n/fr.js, en.js).
 * Le sigle reste celui en usage dans le Groupe.
 *
 * Particularité : le Président-Directeur Général de Neptune Holding Co. est aussi le
 * Directeur Général de Neptune Oil (une seule et même personne). DIRECTION_GENERALE_PAR_PDG
 * liste les entités concernées.
 */

export const DIRECTIONS = {
  no: [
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
}

/** Entités dont la Direction Générale est assurée par le PDG de la Holding. */
export const DIRECTION_GENERALE_PAR_PDG = ['no']

/** Rattachés à la Direction Générale de l'entité (affichés avec elle, pas comme directions). */
export const DIRECTION_GENERALE = {
  no: ['dga', 'cabinet'],
}
