export default function Footer() {
  return (
    <footer>
      <div className="footer-inner">
        <p>
          Designed &amp; Developed by <span>Sunil Kumar</span> · © {new Date().getFullYear()}
        </p>
        <p className="footer-tagline">
          Building scalable software with passion, precision, and purpose.
        </p>
        <a href="#home" className="footer-top magnetic" aria-label="Back to top">↑</a>
      </div>
    </footer>
  )
}
