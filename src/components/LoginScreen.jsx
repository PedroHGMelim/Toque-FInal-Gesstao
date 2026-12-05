import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logo from '../assets/logo_toque-final-104h.png';
import { loginUser } from '../services/storage';
import '../styles/LoginScreen.css';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(() => {
    const emailSalvo = localStorage.getItem('emailSalvo');
    if (!emailSalvo) return '';
    try {
      return JSON.parse(emailSalvo);
    } catch {
      return emailSalvo;
    }
  });

  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState(
    location.state?.successMessage || ''
  );

  useEffect(() => {
    localStorage.setItem('emailSalvo', JSON.stringify(email));
  }, [email]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const result = loginUser({ email, password });

    if (!result.ok) {
      setError(result.message);
      return;
    }

    navigate('/Home', { replace: true });
  };

  return (
    <div className="login-page">
      <header className="login-header">
        <img
          src={logo}
          alt="Logo Toque Final Gesso"
          className="company-logo"
        />
      </header>

      <main className="login-container">
        <form className="login-form" onSubmit={handleSubmit}>
          {infoMessage && <p className="login-success">{infoMessage}</p>}

          <div className="login-form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="Digite seu email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="login-form-group">
            <label htmlFor="password">Senha</label>
            <input
              id="password"
              type="password"
              placeholder="Digite sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            <Link to="/ResetPassword" className="reset-link">
              Esqueceu sua senha?
            </Link>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-button">
            Entrar
          </button>
        </form>
      </main>

      <footer className="login-footer">
        <Link to="/Register">Não tem uma conta? Registre-se aqui</Link>
      </footer>
    </div>
  );
}

export default Login;