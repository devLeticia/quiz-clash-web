import { useTranslation } from 'react-i18next'

export function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="flex flex-col items-center gap-1.5 px-[22px] pb-4 text-center font-mono text-[9px] leading-none font-semibold tracking-[.14em] text-faint">
      <p>{t('footer.rights', { year: 2026 })}</p>
      <p>
        {t('footer.createdBy')}{' '}
        <a
          href="https://www.linkedin.com/in/leticia-s-goncalves/"
          target="_blank"
          rel="noreferrer"
          className="text-label underline decoration-transparent underline-offset-2 transition-[text-decoration-color] duration-200 hover:decoration-current"
        >
          LETICIA GONCALVES
        </a>
      </p>
    </footer>
  )
}
