export default function Contact() {
  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Reservation requested successfully!");
  };

  return (
    <main className="content-section">
      <div className="container container-split">
        <div className="info-block">
          <span className="section-tag">Visit Us</span>
          <h2>Location & Hours</h2>
          <p>113 Sakura Lane, NY 10001</p>
          <p>Phone: +(855) 71 524 483</p>
        </div>

        <div className="form-block">
          <h3>Secure Your Table</h3>
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" placeholder="e.g., Jane Doe" required />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" required />
            </div>
            <button type="submit" className="btn btn-submit">
              Request Booking
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
