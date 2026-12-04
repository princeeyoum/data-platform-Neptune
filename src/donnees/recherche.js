/**
 * RECHERCHE DANS UN TEXTE : sans tenir compte des majuscules, des accents ni de la forme des
 * apostrophes (« controle » trouve « Contrôle », « l'audit » trouve « l’Audit »).
 *
 * Une recherche est découpée en mots : un texte correspond s'il contient TOUS les mots, dans
 * n'importe quel ordre (« ventes pilotage » trouve « Pilotage des ventes »). Les parties
 * trouvées peuvent être surlignées (decouper).
 */

/** Ramène un texte à sa forme de comparaison : minuscules, sans accents, apostrophe droite. */
const plier = (texte) =>
  texte
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')

/**
 * Les mots d'une recherche, pliés et sans doublons (les séparateurs ne comptent pas). Une
 * lettre seule (« l' », « d' ») n'est cherchée que si elle est toute la recherche.
 */
export const motsDe = (recherche) => {
  const mots = [
    ...new Set(
      plier(recherche)
        .split(/[\s'"«»“”.,;:!?()[\]/\\|+*–—-]+/)
        .filter(Boolean),
    ),
  ]
  const significatifs = mots.filter((mot) => mot.length > 1)
  return significatifs.length ? significatifs : mots
}

/** Le texte contient-il tous les mots ? (vrai s'il n'y a aucun mot) */
export const contientTout = (texte, mots) => {
  const plie = plier(texte)
  return mots.every((mot) => plie.includes(mot))
}

/**
 * Découpe un texte en morceaux, surlignés là où un des mots apparaît.
 * @returns {{ texte: string, trouve: boolean }[]}
 */
export const decouper = (texte, mots) => {
  // Texte plié, et pour chacun de ses caractères la place du caractère d'origine : un
  // caractère peut donner zéro (accent isolé) ou deux caractères pliés (œ → oe)
  let plie = ''
  const debuts = []
  const fins = []
  let position = 0
  for (const caractere of texte) {
    const morceau = plier(caractere)
    for (let i = 0; i < morceau.length; i += 1) {
      debuts.push(position)
      fins.push(position + caractere.length)
    }
    plie += morceau
    position += caractere.length
  }

  // Parties trouvées, dans le texte d'origine, fusionnées quand elles se touchent
  const parties = []
  for (const mot of mots) {
    for (let i = plie.indexOf(mot); i !== -1; i = plie.indexOf(mot, i + 1)) {
      parties.push([debuts[i], fins[i + mot.length - 1]])
    }
  }
  parties.sort((a, b) => a[0] - b[0])
  const fusion = []
  for (const [debut, fin] of parties) {
    const derniere = fusion.at(-1)
    if (derniere && debut <= derniere[1]) derniere[1] = Math.max(derniere[1], fin)
    else fusion.push([debut, fin])
  }

  const morceaux = []
  let curseur = 0
  for (const [debut, fin] of fusion) {
    if (debut > curseur) morceaux.push({ texte: texte.slice(curseur, debut), trouve: false })
    morceaux.push({ texte: texte.slice(debut, fin), trouve: true })
    curseur = fin
  }
  if (curseur < texte.length) morceaux.push({ texte: texte.slice(curseur), trouve: false })
  return morceaux
}
