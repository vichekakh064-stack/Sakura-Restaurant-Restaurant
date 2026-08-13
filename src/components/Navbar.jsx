import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { auth } from "../firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // តាមដាន Auth State ដើម្បីដឹងថា User បាន Login ឬនៅ
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // មុខងារ Logout
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  return (
    <header
      className="navbar"
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "1rem 2rem",
        backgroundColor: "#141414",
      }}
    >
      <div className="logo" style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
        <Link to="/" style={{ color: "#fff", textDecoration: "none" }}>
          Sakura & Smoke
        </Link>
      </div>
      <nav>
        <ul
          style={{
            display: "flex",
            listStyle: "none",
            gap: "20px",
            alignItems: "center",
            margin: 0,
            padding: 0,
          }}
        >
          <li>
            <Link to="/" style={{ color: "#ccc", textDecoration: "none" }}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/about" style={{ color: "#ccc", textDecoration: "none" }}>
              Our Story
            </Link>
          </li>
          <li>
            <Link to="/menu" style={{ color: "#ccc", textDecoration: "none" }}>
              Signature Menu
            </Link>
          </li>
          <li>
            <Link
              to="/contact"
              style={{ color: "#ccc", textDecoration: "none" }}
            >
              Reservations
            </Link>
          </li>

          {/* បង្ហាញ Dashboard & Logout បើបាន Login រួច ឬ បង្ហាញ Login បើមិនទាន់ Login */}
          {user ? (
            <>
              <li>
                <Link
                  to="/dashboard"
                  style={{
                    color: "#e63946",
                    fontWeight: "bold",
                    textDecoration: "none",
                  }}
                >
                  Dashboard
                </Link>
              </li>
              <li>
                <button
                  onClick={handleLogout}
                  style={{
                    backgroundColor: "#bc002d",
                    color: "#fff",
                    border: "none",
                    padding: "6px 14px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  Logout
                </button>
              </li>
            </>
          ) : (
            <li>
              <Link
                to="/login"
                style={{
                  backgroundColor: "#bc002d",
                  color: "#fff",
                  padding: "6px 16px",
                  borderRadius: "4px",
                  textDecoration: "none",
                  fontWeight: "bold",
                  display: "inline-block",
                }}
              >
                Login
              </Link>
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
}
