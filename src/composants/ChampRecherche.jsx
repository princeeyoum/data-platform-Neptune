/**
 * CHAMP DE RECHERCHE : loupe, saisie, bouton « effacer » (aussi : touche Échap).
 *
 *   <ChampRecherche valeur={texte} onChange={setTexte} libelle="…" indication="…"
 *                   libelleEffacer="…" controle="id-de-la-liste" ref={champ} />
 *
 * La recherche se fait pendant la saisie : il n'y a rien à valider. `controle` relie le
 * champ à la liste qu'il filtre (lecteurs d'écran).
 *
 * <Surligne texte="…" mots={mots} /> : le texte, avec les mots recherchés surlignés
 * (voir src/donnees/recherche.js).
 */
import { useId, useRef } from 'react'

import Icone from 'src/composants/Icone'
import { decouper } from 'src/donnees/recherche'
import './ChampRecherche.css'

const ChampRecherche = ({
  valeur,
  onChange,
  libelle,
  indication,
  libelleEffacer,
  controle,
  className = '',
  ref,
}) => {
  const id = useId()
  const interne = useRef(null)
  const champ = ref ?? interne

  const effacer = () => {
    onChange('')
    champ.current?.focus()
  }

  return (
    <div className={`recherche ${className}`} role="search">
      <label htmlFor={id} className="visuellement-cache">
        {libelle}
      </label>
      <Icone nom="loupe" taille={18} className="recherche-loupe" />
      <input
        ref={champ}
        id={id}
        type="search"
        value={valeur}
        placeholder={indication}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        aria-controls={controle}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && valeur) {
            e.preventDefault()
            onChange('')
          }
        }}
      />
      {valeur && (
        <button
          type="button"
          className="recherche-effacer"
          onClick={effacer}
          aria-label={libelleEffacer}
          title={libelleEffacer}
        >
          <Icone nom="croix" taille={16} />
        </button>
      )}
    </div>
  )
}

/** Le texte, avec les parties qui correspondent aux mots recherchés surlignées. */
export const Surligne = ({ texte, mots }) =>
  mots.length
    ? decouper(texte, mots).map((morceau, i) =>
        morceau.trouve ? (
          <mark key={i} className="surligne">
            {morceau.texte}
          </mark>
        ) : (
          morceau.texte
        ),
      )
    : texte

export default ChampRecherche
