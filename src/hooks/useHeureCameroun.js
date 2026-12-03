/**
 * HEURE DU CAMEROUN (fuseau Africa/Douala, UTC+1 toute l'année), quel que soit le fuseau
 * de l'appareil : un collaborateur en déplacement voit la date et la salutation du siège.
 *
 * Renvoie l'instant présent (mis à jour chaque minute) et le moment de la journée :
 *   matin       de 5 h à 12 h    « Bonjour »
 *   apresMidi   de 12 h à 18 h   « Bon après-midi »
 *   soir        de 18 h à 5 h    « Bonsoir »
 */
import { useEffect, useState } from 'react'

export const FUSEAU = 'Africa/Douala'

/** Heure de début de chaque moment (incluse), du plus tardif au plus matinal. */
const MOMENTS = [
  { cle: 'soir', debut: 18 },
  { cle: 'apresMidi', debut: 12 },
  { cle: 'matin', debut: 5 },
]

const HEURE = new Intl.DateTimeFormat('en-GB', {
  timeZone: FUSEAU,
  hour: 'numeric',
  hourCycle: 'h23',
})

/** Moment de la journée au Cameroun ; avant 5 h, c'est encore le soir. */
export const momentDe = (date) => {
  const heure = Number(HEURE.format(date))
  return MOMENTS.find((m) => heure >= m.debut)?.cle ?? 'soir'
}

const useHeureCameroun = () => {
  const [maintenant, setMaintenant] = useState(() => new Date())

  useEffect(() => {
    const minuterie = setInterval(() => setMaintenant(new Date()), 60_000)
    return () => clearInterval(minuterie)
  }, [])

  return { maintenant, moment: momentDe(maintenant) }
}

export default useHeureCameroun
