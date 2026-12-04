/**
 * ORGANISATION DU GROUPE : la Direction Générale et les directions de chaque entité
 * (niveau des directions seulement).
 *
 * DIRECTIONS est le référentiel commun : sigle et couleur de chaque direction, une seule
 * fois. Chaque entité liste ensuite ses directions par leur clé :
 *
 *   <cle de l'entité>: {
 *     directionGenerale: {
 *       parPdg: true,                  // assurée par le PDG de la Holding
 *       rattaches: ['dga', 'cabinet'], // affichés avec la Direction Générale
 *     },
 *     directions: ['dag', 'daj', …],   // dans l'ordre d'affichage
 *   }
 *
 * Neptune Oil : reprise de l'organigramme des postes. Son Directeur Général est le
 * Président-Directeur Général de Neptune Holding Co. (une seule et même personne).
 * MAQUETTE : les directions des autres entités sont FICTIVES, en attendant les vraies.
 *
 * Les libellés sont traduits (src/i18n/fr.js et en.js) :
 *   organisation.directions.<cle>  et  organisation.rattaches.<cle>
 * Le sigle reste celui en usage dans le Groupe.
 */

export const DIRECTIONS = {
  dag: { sigle: 'DAG', couleur: '#2563EB' },
  daj: { sigle: 'DAJ', couleur: '#7C3AED' },
  dai: { sigle: 'DAI', couleur: '#DB2777' },
  dco: { sigle: 'DCO', couleur: '#EA580C' },
  dcg: { sigle: 'DCG', couleur: '#0891B2' },
  ddr: { sigle: 'DDR', couleur: '#16A34A' },
  df: { sigle: 'DF', couleur: '#CA8A04' },
  dit: { sigle: 'DIT', couleur: '#4F46E5' },
  drh: { sigle: 'DRH', couleur: '#E11D48' },
  dsp: { sigle: 'DSP', couleur: '#0D9488' },
  dt: { sigle: 'DT', couleur: '#9333EA' },
  pe: { sigle: 'PE', couleur: '#B45309' },
}

export const ORGANISATION = {
  no: {
    directionGenerale: { parPdg: true, rattaches: ['dga', 'cabinet'] },
    directions: ['dag', 'daj', 'dai', 'dco', 'dcg', 'ddr', 'df', 'dit', 'drh', 'dsp', 'dt', 'pe'],
  },

  // Maithé Food : pas encore de directions. Ses tableaux de bord sont ceux de toute l'entité
  // (sans direction dans rapports.js) : son espace les présente directement.
  mai: { directions: [] },

  // ---------- Maquette : directions fictives, à remplacer par les vraies ----------
  psl: { directions: ['dco', 'dt', 'df'] },
  abc: { directions: ['df', 'daj', 'dai'] },
  ctf: { directions: ['dt', 'dco', 'drh'] },
  tit: { directions: ['dt', 'dco', 'df'] },
}

/**
 * Organisation d'une entité, directions complétées par le référentiel :
 * { directionGenerale, directions: [{ cle, sigle, couleur }] }.
 * Vide si l'entité n'est pas encore renseignée.
 */
export const organisationDe = (cle) => {
  const organisation = ORGANISATION[cle]
  return {
    directionGenerale: organisation?.directionGenerale ?? null,
    directions: (organisation?.directions ?? []).map((d) => ({ cle: d, ...DIRECTIONS[d] })),
  }
}
