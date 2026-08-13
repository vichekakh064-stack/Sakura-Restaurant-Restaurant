import { Link } from "react-router-dom";

export default function Home() {
  return (
    <header className="hero-section">
      <div className="hero-content">
        <p className="hero-sub">Tradition Meets Modern Culinary Craft</p>
        <h1>Savor the Art of Japanese Izakaya</h1>
        <p className="hero-desc">
          Fresh daily catches, house-smoked yakitori, and a curated premium sake
          selection served in an intimate, minimalist setting.
        </p>
        <div className="hero-buttons">
          <Link to="/menu" className="btn btn-primary">
            Explore Menu
          </Link>
          <Link to="/contact" className="btn btn-secondary">
            Book a Table
          </Link>
        </div>
      </div>
    </header>
  );
}
