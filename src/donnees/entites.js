/**
 * LES ENTITÉS DU GROUPE Neptune Holding Co. (logos et couleurs de la présentation CAP100).
 *
 * L'ordre de la liste est celui de l'affichage. La première entité est celle que
 * l'organisation du Groupe montre à l'ouverture.
 *
 * Ajouter une entité : une ligne ici, son logo dans src/assets/entites/, et son activité
 * dans les dictionnaires (activites.<cle> dans src/i18n/fr.js et en.js).
 */
import logoNo from 'src/assets/entites/no.png'
import logoPsl from 'src/assets/entites/psl.png'
import logoAbc from 'src/assets/entites/abc.png'
import logoCtf from 'src/assets/entites/ctf.png'
import logoTit from 'src/assets/entites/tit.png'
import logoMai from 'src/assets/entites/mai.png'

export const ENTITES = [
  { cle: 'no', nom: 'Neptune Oil', logo: logoNo, couleur: '#1C3F7A' },
  { cle: 'psl', nom: 'PSL', logo: logoPsl, couleur: '#1F7BC0' },
  { cle: 'abc', nom: 'ABC Finance', logo: logoAbc, couleur: '#5B3FD9' },
  { cle: 'ctf', nom: 'CTF', logo: logoCtf, couleur: '#E8661E' },
  { cle: 'tit', nom: 'TITIMA SA', logo: logoTit, couleur: '#0E9AA7' },
  { cle: 'mai', nom: 'Maithé Food', logo: logoMai, couleur: '#8DA020' },
]

/** Clé de l'entité affichée par défaut (la première de la liste). */
export const ENTITE_PAR_DEFAUT = ENTITES[0].cle
