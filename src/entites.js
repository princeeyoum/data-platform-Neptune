/**
 * Les entités du Groupe Neptune Holding Co. (logos et couleurs repris de la présentation CAP100).
 */
import logoNo from './assets/entites/no.png'
import logoPsl from './assets/entites/psl.png'
import logoAbc from './assets/entites/abc.png'
import logoCtf from './assets/entites/ctf.png'
import logoTit from './assets/entites/tit.png'
import logoMai from './assets/entites/mai.png'

export const ENTITES = [
  {
    cle: 'no',
    nom: 'Neptune Oil',
    activite: 'Distribution pétrolière',
    logo: logoNo,
    couleur: '#1C3F7A',
  },
  {
    cle: 'psl',
    nom: 'PSL',
    activite: 'Services & logistique pétrolière',
    logo: logoPsl,
    couleur: '#1F7BC0',
  },
  {
    cle: 'abc',
    nom: 'ABC Finance',
    activite: 'Services financiers',
    logo: logoAbc,
    couleur: '#5B3FD9',
  },
  {
    cle: 'ctf',
    nom: 'CTF',
    activite: 'Fabrication de pneumatiques',
    logo: logoCtf,
    couleur: '#E8661E',
  },
  {
    cle: 'tit',
    nom: 'TITIMA SA',
    activite: 'Activités maritimes',
    logo: logoTit,
    couleur: '#0E9AA7',
  },
  {
    cle: 'mai',
    nom: 'Maithé Food',
    activite: 'Restauration & commerce',
    logo: logoMai,
    couleur: '#8DA020',
  },
]
