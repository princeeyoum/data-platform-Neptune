/**
 * BARRE DES PAGES DU PARCOURS (espace d'une entité, organisation du Groupe) : la même
 * partout, pour que chaque page se comporte de la même façon.
 *
 *   « Retour » | logo ou pictogramme, titre, sous-titre | FR EN | clair / sombre | actions | compte
 *   Fil d'Ariane (chaque étape passée reste à un clic)
 *
 *   <BarrePage
 *     retour={{ vers: '/', libelle: 'Retour à l’accueil' }}
 *     visuel={{ logo: entite.logo }}          ou   visuel={{ icone: 'organigramme' }}
 *     titre="Neptune Oil"
 *     sousTitre="Distribution de produits pétroliers"
 *     actions={<button className="barre-bouton">…</button>}
 *     ariane={[{ libelle: 'Accueil', vers: '/' }, { libelle: 'Neptune Oil' }]}
 *   />
 *
 * La dernière étape du fil d'Ariane (sans `vers`) est la page en cours. Le logo prend la
 * couleur --c de la page (celle de l'entité).
 */
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import Icone from 'src/composants/Icone'
import BasculeTheme from 'src/composants/BasculeTheme'
import MenuCompte from 'src/composants/MenuCompte'
import SelecteurLangue from 'src/composants/SelecteurLangue'
import './BarrePage.css'

const BarrePage = ({ retour, visuel, titre, sousTitre, actions, ariane }) => {
  const { t } = useTranslation()

  return (
    <>
      <header className="barre">
        <Link
          to={retour.vers}
          className="barre-bouton barre-retour"
          title={retour.libelle}
          aria-label={retour.libelle}
          viewTransition
        >
          <Icone nom="retour" taille={18} />
          <span>{t('navigation.retour')}</span>
        </Link>

        <div className="barre-identite">
          {visuel.logo ? (
            <span className="barre-visuel barre-visuel-logo">
              <img src={visuel.logo} alt="" />
            </span>
          ) : (
            <span className="barre-visuel barre-visuel-icone" aria-hidden="true">
              <Icone nom={visuel.icone} taille={20} />
            </span>
          )}
          <div className="barre-texte">
            <h1>{titre}</h1>
            {sousTitre && <span>{sousTitre}</span>}
          </div>
        </div>

        <SelecteurLangue className="barre-langue" />
        <BasculeTheme />
        {actions}
        <MenuCompte />
      </header>

      <nav className="barre-ariane" aria-label={t('navigation.ariane')}>
        <ol>
          {ariane.map(({ libelle, vers }) => (
            <li key={vers ?? 'page-en-cours'}>
              {vers ? (
                <Link to={vers} viewTransition>
                  {libelle}
                </Link>
              ) : (
                <span aria-current="page">{libelle}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}

export default BarrePage
