import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo_toque-final-104h.png';
import { createClient, getSessionUser, logoutUser } from '../services/storage';
import {
  formatCpfCnpj,
  formatPhone,
  isValidCpfCnpjLength,
  isValidPhoneLength,
} from '../utils/formatters';
import '../styles/ClientForm.css';

function ClientFormScreen() {
  const navigate = useNavigate();
  const user = getSessionUser();

  const [nome, setNome] = useState('');
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [telefone, setTelefone] = useState('');
  const [rua, setRua] = useState('');
  const [numero, setNumero] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidadeUf, setCidadeUf] = useState('');
  const [complemento, setComplemento] = useState('');
  const [error, setError] = useState('');

  const handleLogout = () => {
    logoutUser();
    navigate('/', { replace: true });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!nome.trim()) {
      setError('Informe o nome do cliente ou razão social.');
      return;
    }

    if (!isValidCpfCnpjLength(cpfCnpj)) {
      setError('Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido.');
      return;
    }

    if (!isValidPhoneLength(telefone)) {
      setError('Informe um telefone / WhatsApp válido com DDD.');
      return;
    }

    if (!rua.trim() || !numero.trim() || !bairro.trim() || !cidadeUf.trim()) {
      setError('Preencha todos os campos obrigatórios do endereço da obra.');
      return;
    }

    const savedClient = createClient({
      nome,
      cpfCnpj,
      telefone,
      endereco: {
        rua,
        numero,
        bairro,
        cidadeUf,
        complemento,
      },
    });

    navigate(`/Cliente/${savedClient.id}`, { replace: true });
  };

  return (
    <div className="client-form-page">
      <header className="app-brand-header">
        <img
          src={logo}
          alt="Logo Toque Final Gesso"
          className="app-brand-logo"
          onClick={() => navigate('/Home')}
        />
      </header>

      <div className="cf-subbar">
        <button
          type="button"
          className="cf-back-btn"
          onClick={() => navigate('/Home')}
        >
          ← Voltar para Home
        </button>

        <div className="cf-subbar-user">
          <span>Bem vindo(a), {user?.name || 'Usuário'}</span>
          <button type="button" className="cf-logout-btn" onClick={handleLogout}>
            Sair
          </button>
        </div>
      </div>

      <main className="cf-page-main">
        <div className="cf-page-card">
          <h1>Cadastrar Novo Cliente</h1>
          <p className="cf-subtitle">
            Preencha os dados do cliente e o endereço da obra para iniciar a gestão de orçamentos.
          </p>

          <form className="client-form" onSubmit={handleSubmit}>
            <div className="client-form-grid">
              <div className="cf-field cf-full">
                <label htmlFor="page-cf-nome">Nome do Cliente / Razão Social *</label>
                <input
                  id="page-cf-nome"
                  type="text"
                  placeholder="Ex.: João da Silva ou Construtora Horizonte Ltda"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  required
                />
              </div>

              <div className="cf-field">
                <label htmlFor="page-cf-cpfcnpj">CPF ou CNPJ *</label>
                <input
                  id="page-cf-cpfcnpj"
                  type="text"
                  placeholder="000.000.000-00 ou 00.000.000/0000-00"
                  value={cpfCnpj}
                  onChange={(e) => setCpfCnpj(formatCpfCnpj(e.target.value))}
                  required
                />
              </div>

              <div className="cf-field">
                <label htmlFor="page-cf-telefone">Telefone / WhatsApp *</label>
                <input
                  id="page-cf-telefone"
                  type="text"
                  placeholder="(19) 99999-9999"
                  value={telefone}
                  onChange={(e) => setTelefone(formatPhone(e.target.value))}
                  required
                />
              </div>

              <div className="cf-section-title cf-full">Endereço da Obra</div>

              <div className="cf-field cf-two-thirds">
                <label htmlFor="page-cf-rua">Rua / Logradouro *</label>
                <input
                  id="page-cf-rua"
                  type="text"
                  placeholder="Ex.: Rua Barão de Jaguara"
                  value={rua}
                  onChange={(e) => setRua(e.target.value)}
                  required
                />
              </div>

              <div className="cf-field cf-one-third">
                <label htmlFor="page-cf-numero">Número *</label>
                <input
                  id="page-cf-numero"
                  type="text"
                  placeholder="Ex.: 1250"
                  value={numero}
                  onChange={(e) => setNumero(e.target.value)}
                  required
                />
              </div>

              <div className="cf-field">
                <label htmlFor="page-cf-bairro">Bairro *</label>
                <input
                  id="page-cf-bairro"
                  type="text"
                  placeholder="Ex.: Taquaral"
                  value={bairro}
                  onChange={(e) => setBairro(e.target.value)}
                  required
                />
              </div>

              <div className="cf-field">
                <label htmlFor="page-cf-cidade">Cidade / UF *</label>
                <input
                  id="page-cf-cidade"
                  type="text"
                  placeholder="Ex.: Campinas / SP"
                  value={cidadeUf}
                  onChange={(e) => setCidadeUf(e.target.value)}
                  required
                />
              </div>

              <div className="cf-field cf-full">
                <label htmlFor="page-cf-complemento">Complemento (opcional)</label>
                <input
                  id="page-cf-complemento"
                  type="text"
                  placeholder="Ex.: Apto 42, Bloco B, Condomínio Residencial"
                  value={complemento}
                  onChange={(e) => setComplemento(e.target.value)}
                />
              </div>
            </div>

            {error && <p className="cf-error">{error}</p>}

            <div className="cf-actions">
              <button
                type="button"
                className="cf-btn-secondary"
                onClick={() => navigate('/Home')}
              >
                Cancelar
              </button>
              <button type="submit" className="cf-btn-primary">
                Salvar e Abrir Orçamentos
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default ClientFormScreen;