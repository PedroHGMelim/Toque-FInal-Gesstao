import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/ResetPasswordScreen.css';
import logo from '../assets/logo_toque-final-104h.png';

function ResetPassword() {
    const [email, setEmail] = useState('');
    const [newpassword, setNewPassword] = useState('');
    const [confirmationpassword, setConfirmationPassword] = useState('');
    const [error, setError] = useState('');

    const passwordError =
        newpassword && confirmationpassword && newpassword !== confirmationpassword ? 'Erro ao resetar a senha: Senhas não correspondem' : '';

    const handleSubmit = (e) => {
        e.preventDefault();

        if (newpassword !== confirmationpassword) {
            setError('Erro ao resetar a senha: Senhas não correspondem');
            return;
        }

        setError('');
        // lógica de resetar senha (lembrete para depois)
    };

    return (
        <div className="reset-page">

            <header className="reset-header">
                <img
                    src={logo}
                    alt="logo toque final gesso"
                    className="company-logo"
                />
            </header>

            <main className="reset-container">

                <form className="reset-form" onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label htmlFor="user-email">Email</label>

                        <input
                            id="email"
                            type="email"
                            placeholder="Digite seu email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="new-password">Nova Senha</label>

                        <input
                            id="newpassword"
                            type="password"
                            placeholder="Digite a sua nova senha"
                            value={newpassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirm-password">Confirmar Senha</label>

                        <input
                            id="confirmationpassword"
                            type="password"
                            placeholder="Digite sua senha"
                            value={confirmationpassword}
                            onChange={(e) => setConfirmationPassword(e.target.value)}
                            required
                        />
                    </div>

                    {(passwordError || error) && (
                        <p className="error">{passwordError || error}</p>
                    )}

                    <button type="submit" className="reset-button">
                        Redefinir Senha
                    </button>

                </form>

            </main>

            <footer className="reset-footer">
                <Link to="/">
                    Lembra sua senha? Entre por aqui
                </Link>
                <br />
                <Link to="/Register">
                    Não tem uma conta? Registre-se aqui
                </Link>
            </footer>

        </div>
    );
}

export default ResetPassword;
