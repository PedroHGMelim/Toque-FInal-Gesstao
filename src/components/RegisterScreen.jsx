import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/RegisterScreen.css';
import logo from '../assets/logo_toque-final-104h.png';

function Register() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [user, setUser] = useState('');

    return (
        <div className="register-page">

            <header className="register-header">
                <img
                    src={logo}
                    alt="logo toque final gesso"
                    className="company-logo"
                />
            </header>

            <main className="register-container">

                <form className="register-form">

                    <div className="form-group">
                        <label htmlFor="user-name">Nome</label>

                        <input
                            id="user"
                            type="text"
                            placeholder="Digite seu nome"
                            value={user}
                            onChange={(e) => setUser(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="user-email">Email</label>

                        <input
                            id="email"
                            type="email"
                            placeholder="Digite o seu email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="user-password">Senha</label>

                        <input
                            id="password"
                            type="password"
                            placeholder="Digite a sua senha"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="register-button">
                        Registrar
                    </button>

                </form>

            </main>

            <footer className="register-footer">
                <Link to="/">
                    Tem uma conta? Entre por aqui
                </Link>
            </footer>

        </div>
    );
}

export default Register;