/**
 * Les entités du Groupe Neptune Holding Co. (logos et couleurs repris de la présentation CAP100).
 * Le libellé de l'activité est traduit : accueil.activites.<cle> dans src/i18n/fr.js et en.js.
 */
import logoNo from './assets/entites/no.png'
import logoPsl from './assets/entites/psl.png'
import logoAbc from './assets/entites/abc.png'
import logoCtf from './assets/entites/ctf.png'
import logoTit from './assets/entites/tit.png'
import logoMai from './assets/entites/mai.png'

export const ENTITES = [
  { cle: 'no', nom: 'Neptune Oil', logo: logoNo, couleur: '#1C3F7A' },
  { cle: 'psl', nom: 'PSL', logo: logoPsl, couleur: '#1F7BC0' },
  { cle: 'abc', nom: 'ABC Finance', logo: logoAbc, couleur: '#5B3FD9' },
  { cle: 'ctf', nom: 'CTF', logo: logoCtf, couleur: '#E8661E' },
  { cle: 'tit', nom: 'TITIMA SA', logo: logoTit, couleur: '#0E9AA7' },
  { cle: 'mai', nom: 'Maithé Food', logo: logoMai, couleur: '#8DA020' },
]
