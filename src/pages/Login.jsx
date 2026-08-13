import { useState } from "react";
import { auth } from "../firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      alert("ចូលប្រព័ន្ធជោគជ័យ!");
      navigate("/dashboard");
    } catch (error) {
      alert(error.message);
    }
    setLoading(false);
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      alert("ចុះឈ្មោះជោគជ័យ!");
      navigate("/dashboard");
    } catch (error) {
      alert(error.message);
    }
    setLoading(false);
  };

  const handleResetPassword = async () => {
    if (!email) return alert("សូមបញ្ចូល Email ជាមុនសិន!");
    try {
      await sendPasswordResetEmail(auth, email);
      alert("បានផ្ញើ Link ប្តូរពាក្យសម្ងាត់ទៅកាន់ Email របស់អ្នកហើយ!");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <main className="content-section">
      <div className="container" style={{ maxWidth: "450px" }}>
        <div className="form-block">
          <h3>{isRegistering ? "Create Account" : "Admin Login"}</h3>
          <form onSubmit={isRegistering ? handleSignUp : handleLogin}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sakurasmoke.com"
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <button type="submit" className="btn btn-submit" disabled={loading}>
              {loading
                ? "Processing..."
                : isRegistering
                  ? "Sign Up"
                  : "Sign In"}
            </button>
          </form>

          <div
            style={{
              marginTop: "15px",
              textAlign: "center",
              fontSize: "0.85rem",
            }}
          >
            <button
              type="button"
              onClick={() => setIsRegistering(!isRegistering)}
              style={{
                background: "none",
                border: "none",
                color: "#bc002d",
                cursor: "pointer",
              }}
            >
              {isRegistering
                ? "Already have an account? Login"
                : "Need an account? Register"}
            </button>
            <br />
            <button
              type="button"
              onClick={handleResetPassword}
              style={{
                background: "none",
                border: "none",
                color: "#666",
                cursor: "pointer",
                marginTop: "8px",
              }}
            >
              Forgot Password?
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
