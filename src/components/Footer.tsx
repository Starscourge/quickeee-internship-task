import css from './Footer.module.css'

/** Sits outside the app shell so sheets, sticky bars and overlays never cover it. */
export function Footer() {
  return (
    <footer className={`${css.footer} site-footer`}>
      <p>
        Made with <span role="img" aria-label="love">❤️</span> by Tushman Khalse
      </p>
    </footer>
  )
}
