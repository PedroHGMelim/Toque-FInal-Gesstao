import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/logo_toque-final-104h.png';
import { resetUserPassword } from '../services/storage';
import '../styles/ResetPasswordScreen.css';

function ResetPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [newpassword, setNewPassword] = useState('');
  const [confirmationpassword, setConfirmationPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const passwordMismatch =
    newpassword && confirmationpassword && newpassword !== confirmationpassword
      ? 'Erro ao resetar a senha: as senhas não correspondem.'
      : '';

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newpassword !== confirmationpassword) {
      setError('Erro ao resetar a senha: as senhas não correspondem.');
      return;
    }

    const result = resetUserPassword({
      email,
      newPassword: newpassword,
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
        state: { successMessage: 'Senha atualizada com sucesso! Faça login novamente.' },
      });
    }, 900);
  };

  return (
    <div className="reset-page">
      <header className="reset-header">
        <img
          src={logo}
          alt="Logo Toque Final Gesso"
          className="company-logo"
        />
      </header>

      <main className="reset-container">
        <form className="reset-form" onSubmit={handleSubmit}>
          <div className="reset-form-group">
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

          <div className="reset-form-group">
            <label htmlFor="newpassword">Nova Senha</label>
            <input
              id="newpassword"
              type="password"
              placeholder="Digite a sua nova senha"
              value={newpassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              minLength={4}
              required
            />
          </div>

          <div className="reset-form-group">
            <label htmlFor="confirmationpassword">Confirmar Senha</label>
            <input
              id="confirmationpassword"
              type="password"
              placeholder="Digite sua senha"
              value={confirmationpassword}
              onChange={(e) => setConfirmationPassword(e.target.value)}
              autoComplete="new-password"
              minLength={4}
              required
            />
          </div>

          {(passwordMismatch || error) && (
            <p className="reset-error">{passwordMismatch || error}</p>
          )}
          {success && <p className="reset-success">{success}</p>}

          <button type="submit" className="reset-button" disabled={Boolean(success)}>
            Redefinir Senha
          </button>
        </form>
      </main>

      <footer className="reset-footer">
        <Link to="/">Lembra sua senha? Entre por aqui</Link>
        <Link to="/Register">Não tem uma conta? Registre-se aqui</Link>
      </footer>
    </div>
  );
}

export default ResetPassword;