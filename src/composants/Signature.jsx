/**
 * Signature du service, en bas à droite de la page d'accueil (pas sur la connexion) :
 * « Développé par le Service ERP, BI & Process Automation ».
 */
import React from 'react'
import { useTranslation } from 'react-i18next'

const Signature = ({ className = '' }) => {
  const { t } = useTranslation()
  return (
    <p className={`signature ${className}`.trim()}>
      {t('app.signature.prefixe')} <strong>{t('app.signature.service')}</strong>
    </p>
  )
}

export default Signature
