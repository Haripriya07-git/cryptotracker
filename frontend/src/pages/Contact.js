import "./info-pages.css";

export default function Contact() {
  return (
    <div className="info-page">
      <div className="info-hero">
        <p className="info-kicker">Contact Us</p>
        <h1>Contact CryptoTrack</h1>
      </div>

      <section className="info-panel feedback-panel">
        <h2>Email</h2>
        <a
          className="info-link-button"
          href="mailto:harivijaya1707@gmail.com?subject=CryptoTrack%20Inquiry"
        >
          harivijaya1707@gmail.com
        </a>
      </section>
    </div>
  );
}
