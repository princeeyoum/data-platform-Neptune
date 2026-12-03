/**
 * MOSAÏQUE DU GROUPE : la vitrine de la page de connexion sur ordinateur (fond « CAP100
 * moderne »).
 *
 * Neptune Holding Co. au centre, ses entités autour, et trois tuiles de données (courbe,
 * histogramme, anneau) qui évoquent les tableaux de bord. Le tout est posé sur un plan
 * incliné en perspective, qui flotte lentement ; les tuiles s'élèvent une à une à l'ouverture.
 *
 * - Purement décorative (aria-hidden) : la carte de connexion porte seule l'information.
 * - Grille de 4 colonnes x 4 rangées, cases de 200 x 118 (repère du fond d'origine, en
 *   1920 x 1080), mise à l'échelle de l'écran par la variable --u (voir Connexion.css).
 * - Les entités sont placées par leur clé : la composition est dessinée pour les logos
 *   actuels. Une entité retirée de src/donnees/entites.js laisse simplement sa case vide.
 */
import logoHolding from 'src/assets/neptune-holding.webp'
import { ENTITES } from 'src/donnees/entites'
import './MosaiqueGroupe.css'

/**
 * Les tuiles : position dans la grille (colonne, rangée), hauteur au-dessus du plan (z) et
 * marges intérieures [verticale, horizontale] ajustées à chaque logo.
 * Le Holding vient en premier : il apparaît le premier, les autres le suivent.
 */
const TUILES = [
  { type: 'holding', col: '2 / 4', lig: '2 / 4', z: 46, marges: [60, 56] },
  { type: 'entite', cle: 'no', col: '1 / 3', lig: 1, z: 30, marges: [32, 46] },
  { type: 'entite', cle: 'psl', col: 3, lig: 1, z: 50, marges: [14, 40] },
  { type: 'courbe', col: 4, lig: 1, z: 20 },
  { type: 'entite', cle: 'abc', col: 4, lig: 2, z: 45, marges: [24, 22] },
  { type: 'entite', cle: 'tit', col: 4, lig: 3, z: 35, marges: [26, 24] },
  { type: 'anneau', col: 3, lig: 4, z: 30 },
  { type: 'entite', cle: 'ctf', col: '1 / 3', lig: 4, z: 40, marges: [30, 44] },
  { type: 'barres', col: 1, lig: 3, z: 25 },
  { type: 'entite', cle: 'mai', col: 1, lig: 2, z: 40, marges: [10, 40] },
]

/** Hauteurs de l'histogramme (sur 70) */
const BARRES = [26, 38, 30, 48, 42, 60, 54]

const Libelles = () => (
  <>
    <span className="mos-libelle" />
    <span className="mos-libelle mos-libelle-court" />
  </>
)

const Courbe = () => (
  <>
    <Libelles />
    <svg className="mos-viz" viewBox="0 0 160 70" preserveAspectRatio="none">
      <defs>
        <linearGradient id="mos-aire" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f7fc4" stopOpacity=".35" />
          <stop offset="1" stopColor="#2f7fc4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="mos-trait" x1="0" x2="1">
          <stop offset="0" stopColor="#2f7fc4" />
          <stop offset="1" stopColor="#22c3a6" />
        </linearGradient>
      </defs>
      <path
        className="mos-aire"
        d="M0 55C15 50 22 38 35 40S58 52 70 36 95 20 108 26 135 12 160 6V70H0Z"
        fill="url(#mos-aire)"
      />
      <path
        className="mos-trace"
        d="M0 55C15 50 22 38 35 40S58 52 70 36 95 20 108 26 135 12 160 6"
        pathLength="1"
        fill="none"
        stroke="url(#mos-trait)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  </>
)

const Barres = () => (
  <>
    <Libelles />
    <svg className="mos-viz" viewBox="0 0 160 70">
      <defs>
        <linearGradient id="mos-barre-0" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f7fc4" />
          <stop offset="1" stopColor="#8ec3f0" />
        </linearGradient>
        <linearGradient id="mos-barre-1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c3f7a" />
          <stop offset="1" stopColor="#5a93d6" />
        </linearGradient>
      </defs>
      {BARRES.map((h, i) => (
        <rect
          key={i}
          className="mos-barre"
          x={6 + i * 22}
          y={70 - h}
          width="13"
          height={h}
          rx="4"
          fill={`url(#mos-barre-${i % 2})`}
          style={{ '--i': i }}
        />
      ))}
    </svg>
  </>
)

const Anneau = () => (
  <>
    <svg className="mos-viz" viewBox="0 0 80 80">
      <g fill="none" strokeWidth="10" transform="rotate(-90 40 40)">
        <circle cx="40" cy="40" r="28" stroke="#e3edf9" />
        <circle
          className="mos-arc"
          cx="40"
          cy="40"
          r="28"
          stroke="#2f7fc4"
          strokeDasharray="110 176"
          strokeLinecap="round"
        />
        <circle
          className="mos-arc mos-arc-second"
          cx="40"
          cy="40"
          r="28"
          stroke="#22c3a6"
          strokeDasharray="38 176"
          strokeDashoffset="-118"
          strokeLinecap="round"
        />
      </g>
    </svg>
    <span className="mos-libelles">
      <Libelles />
    </span>
  </>
)

const DONNEES = { courbe: Courbe, barres: Barres, anneau: Anneau }

const contenu = (tuile) => {
  if (tuile.type === 'holding') return <img src={logoHolding} alt="" />
  if (tuile.type === 'entite') {
    const entite = ENTITES.find((e) => e.cle === tuile.cle)
    return entite && <img src={entite.logo} alt="" />
  }
  const Donnees = DONNEES[tuile.type]
  return <Donnees />
}

const MosaiqueGroupe = () => (
  <div className="mos" aria-hidden="true">
    <div className="mos-plan">
      {TUILES.map((tuile, i) => {
        const interieur = contenu(tuile)
        if (!interieur) return null
        return (
          <div
            key={tuile.cle ?? tuile.type}
            className={`mos-tuile mos-${tuile.type}`}
            style={{
              gridColumn: tuile.col,
              gridRow: tuile.lig,
              '--z': tuile.z,
              '--i': i,
              ...(tuile.marges && {
                '--marge-v': tuile.marges[0],
                '--marge-h': tuile.marges[1],
              }),
            }}
          >
            {interieur}
          </div>
        )
      })}
    </div>
  </div>
)

export default MosaiqueGroupe
