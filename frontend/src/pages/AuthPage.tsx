import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

type Mode = "login" | "register";

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === "register" && password !== confirm) {
      setError("Las contrasenas no coinciden");
      return;
    }
    try {
      setLoading(true);
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(email, password);
      }
      navigate("/");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Error de autenticacion");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-visual">
        <div className="visual-content">
          <div className="brand-chip">
            <span className="brand-dot" />
            Garden
          </div>
          <h1>
            Experimenta la musica
            <br />
            con calidad premium.
          </h1>
          <p>
            Descubre, filtra y guarda tus canciones favoritas. crea Playlists,
            feedback instantaneo.
          </p>
          <div className="stats">
            <div>
              <span>Playlists activas</span>
            </div>
            <div>
              <strong>24/7</strong>
            </div>
          </div>
          <div className="hero-image" aria-hidden="true" />
        </div>
      </div>
      <div className="auth-panel">
        <div className="panel-top">
          <div>
            <div className="badge subtle">Acceso seguro</div>
            <h2>
              {mode === "login" ? "Bienvenido de nuevo" : "Crea tu cuenta"}
            </h2>
            <p className="muted">
              {mode === "login"
                ? "Ingresa para gestionar canciones y playlists."
                : "Registrate para crear, editar y compartir tus listas."}
            </p>
          </div>
          <div className="mode-switch">
            <button
              className={mode === "login" ? "solid" : ""}
              onClick={() => setMode("login")}
            >
              Iniciar sesion
            </button>
            <button
              className={mode === "register" ? "solid" : ""}
              onClick={() => setMode("register")}
            >
              Crear cuenta
            </button>
          </div>
        </div>

        <form className="auth-form glass" onSubmit={handleSubmit}>
          <label>
            Email
            <div className="input-shell">
              <input
                type="email"
                placeholder="nombre@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </label>

          <label>
            Contraseña
            <div className="input-shell">
              <input
                type="password"
                placeholder="Minimo 8 caracteres"
                value={password}
                minLength={8}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <small className="hint success">Seguro y encriptado</small>
          </label>

          {mode === "register" && (
            <label>
              Confirmar contraseña
              <div className="input-shell">
                <input
                  type="password"
                  placeholder="Repite tu contraseña"
                  value={confirm}
                  minLength={8}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                />
              </div>
            </label>
          )}

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-primary" disabled={loading}>
            {loading
              ? "Enviando..."
              : mode === "login"
              ? "Ingresar"
              : "Crear cuenta"}
          </button>
          <p className="muted center terms">
            Al continuar aceptas los Terminos y la Politica de privacidad.
          </p>
        </form>

        <p className="center muted switch-copy">
          {mode === "login" ? "No tienes cuenta?" : "Ya tienes cuenta?"}{" "}
          <button
            type="button"
            className="link"
            onClick={() => setMode(mode === "login" ? "register" : "login")}
          >
            {mode === "login" ? "Crear cuenta" : "Iniciar sesion"}
          </button>
        </p>
      </div>
    </div>
  );
}
