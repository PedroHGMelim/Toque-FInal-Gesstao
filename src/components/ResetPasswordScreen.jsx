import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/ResetPasswordScreen.css';
import logo from '../assets/logo_toque-final-104h.png';

function ResetPassword() {
    const [email, setEmail] = useState('');
    const [newpassword, setNewPassword] = useState('');
    const [confirmationpassword, setConfirmationPassword] = useState('');
    const [error, setError] = useState('');

    if(newpassword !== confirmationpassword) {
        setError("Erro ao resetar a senha: Senhas não correspondem");
    } else {
        setError('');
    }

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

                <form className="reset-form">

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
                            type="text"
                            placeholder="Digite o CNPJ da sua empresa"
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

                    {error}

                    <button
                        type="submit"
                        className="reset-button"
                    >
                        Redefinir Senha
                    </button>

                </form>

            </main>

            <footer className="reset-footer">
                <Link to="/">
                    Lembra sua senha? Entre por aqui
                </Link>

                <Link to="/Register">
                    Não tem uma conta? Registre-se aqui
                </Link>
            </footer>

        </div>
    );
}

export default ResetPassword;