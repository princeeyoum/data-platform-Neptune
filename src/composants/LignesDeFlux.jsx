/**
 * LIGNES DE FLUX : le faisceau de sept lignes du fond « CAP100 moderne », qui traverse le bas
 * de son conteneur et remonte vers la droite. Purement décoratif.
 *
 * Repère 1920 x 1080, couvrant le conteneur sans déformation (bas aligné), traits
 * d'épaisseur constante. Le conteneur le place (position absolue, voir les pages).
 *
 *   <LignesDeFlux className="cnx-flux" signal />   fond clair, avec un signal lumineux qui
 *                                                   parcourt lentement la ligne centrale
 *   <LignesDeFlux className="…" surFonce />          en blanc, sur un fond marine
 *
 * En thème sombre, les lignes du fond clair s'éclaircissent (LignesDeFlux.css).
 */
import { useId } from 'react'

import './LignesDeFlux.css'

const FLUX = Array.from({ length: 7 }, (_, k) => {
  const d = `M-50 ${960 + 14 * k}C500 ${860 + 10 * k} 900 ${1010 - 6 * k} 1350 ${760 + 9 * k}S1800 ${520 + 12 * k} 1990 ${430 + 14 * k}`
  return { d, opacite: 0.9 - 0.18 * Math.abs(k - 3), centrale: k === 3 }
})

/** Couleurs du dégradé de chaque ligne : début, milieu, fin */
const TEINTES = {
  clair: ['#2f7fc4', '#2f7fc4', '#22c3a6'],
  fonce: ['#ffffff', '#ffffff', '#5ce0c8'],
}

const LignesDeFlux = ({ className = '', surFonce = false, signal = false }) => {
  const id = useId()
  const [debut, milieu, fin] = TEINTES[surFonce ? 'fonce' : 'clair']

  return (
    <svg
      className={`flux ${surFonce ? 'flux-sur-fonce' : 'flux-sur-clair'} ${className}`}
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-degrade`} x1="0" x2="1">
          <stop offset="0" stopColor={debut} stopOpacity="0" />
          <stop offset=".5" stopColor={milieu} stopOpacity=".5" />
          <stop offset="1" stopColor={fin} stopOpacity="0" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${id}-degrade)`}>
        {FLUX.map(({ d, opacite, centrale }) => (
          <path
            key={d}
            d={d}
            strokeWidth={centrale ? 1.6 : 1}
            opacity={opacite}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>
      {signal && (
        <path
          className="flux-signal"
          d={FLUX[3].d}
          pathLength="1"
          fill="none"
          stroke="#2f7fc4"
          strokeWidth="2.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  )
}

export default LignesDeFlux
