import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/logo_toque-final-104h.png';
import { registerUser } from '../services/storage';
import '../styles/RegisterScreen.css';

function Register() {
  const navigate = useNavigate();

  const [user, setUser] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const result = registerUser({
      name: user,
      email,
      password,
    });

    if (!result.ok) {
      setError(result.message);
      return;
    }

    localStorage.setItem('emailSalvo', JSON.stringify(email.trim().toLowerCase()));
    setSuccess(result.message);

    setTimeout(() => {
      navigate('/', {
        replace: true,
        state: { successMessage: 'Cadastro realizado! Faça login para continuar.' },
      });
    }, 900);
  };

  return (
    <div className="register-page">
      <header className="register-header">
        <img
          src={logo}
          alt="Logo Toque Final Gesso"
          className="company-logo"
        />
      </header>

      <main className="register-container">
        <form className="register-form" onSubmit={handleSubmit}>
          <div className="register-form-group">
            <label htmlFor="user">Nome</label>
            <input
              id="user"
              type="text"
              placeholder="Digite seu nome"
              value={user}
              onChange={(e) => setUser(e.target.value)}
              autoComplete="name"
              required
            />
          </div>

          <div className="register-form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="Digite o seu email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="register-form-group">
            <label htmlFor="password">Senha</label>
            <input
              id="password"
              type="password"
              placeholder="Digite a sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              minLength={4}
              required
            />
          </div>

          {error && <p className="register-error">{error}</p>}
          {success && <p className="register-success">{success}</p>}

          <button type="submit" className="register-button" disabled={Boolean(success)}>
            Registrar
          </button>
        </form>
      </main>

      <footer className="register-footer">
        <Link to="/">Tem uma conta? Entre por aqui</Link>
      </footer>
    </div>
  );
}

export default Register;