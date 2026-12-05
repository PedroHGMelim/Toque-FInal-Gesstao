import { useState } from 'react';
import { createClient, updateClient } from '../services/storage';
import {
  formatCpfCnpj,
  formatPhone,
  isValidCpfCnpjLength,
  isValidPhoneLength,
} from '../utils/formatters';
import '../styles/ClientForm.css';

function ClientFormModal({ clientToEdit = null, onClose, onSaved }) {
  const isEditing = Boolean(clientToEdit);

  const [nome, setNome] = useState(clientToEdit?.nome || '');
  const [cpfCnpj, setCpfCnpj] = useState(clientToEdit?.cpfCnpj || '');
  const [telefone, setTelefone] = useState(clientToEdit?.telefone || '');
  const [rua, setRua] = useState(clientToEdit?.endereco?.rua || '');
  const [numero, setNumero] = useState(clientToEdit?.endereco?.numero || '');
  const [bairro, setBairro] = useState(clientToEdit?.endereco?.bairro || '');
  const [cidadeUf, setCidadeUf] = useState(clientToEdit?.endereco?.cidadeUf || '');
  const [complemento, setComplemento] = useState(
    clientToEdit?.endereco?.complemento || ''
  );
  const [error, setError] = useState('');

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

    const payload = {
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
    };

    const savedClient = isEditing
      ? updateClient(clientToEdit.id, payload)
      : createClient(payload);

    onSaved(savedClient);
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <h2>{isEditing ? 'Editar Dados do Cliente' : 'Cadastrar Novo Cliente'}</h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Fechar janela"
          >
            ✕
          </button>
        </div>

        <form className="client-form" onSubmit={handleSubmit}>
          <div className="client-form-grid">
            <div className="cf-field cf-full">
              <label htmlFor="cf-nome">Nome do Cliente / Razão Social *</label>
              <input
                id="cf-nome"
                type="text"
                placeholder="Ex.: João da Silva ou Construtora Horizonte Ltda"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </div>

            <div className="cf-field">
              <label htmlFor="cf-cpfcnpj">CPF ou CNPJ *</label>
              <input
                id="cf-cpfcnpj"
                type="text"
                placeholder="000.000.000-00 ou 00.000.000/0000-00"
                value={cpfCnpj}
                onChange={(e) => setCpfCnpj(formatCpfCnpj(e.target.value))}
                required
              />
            </div>

            <div className="cf-field">
              <label htmlFor="cf-telefone">Telefone / WhatsApp *</label>
              <input
                id="cf-telefone"
                type="text"
                placeholder="(19) 99999-9999"
                value={telefone}
                onChange={(e) => setTelefone(formatPhone(e.target.value))}
                required
              />
            </div>

            <div className="cf-section-title cf-full">Endereço da Obra</div>

            <div className="cf-field cf-two-thirds">
              <label htmlFor="cf-rua">Rua / Logradouro *</label>
              <input
                id="cf-rua"
                type="text"
                placeholder="Ex.: Rua Barão de Jaguara"
                value={rua}
                onChange={(e) => setRua(e.target.value)}
                required
              />
            </div>

            <div className="cf-field cf-one-third">
              <label htmlFor="cf-numero">Número *</label>
              <input
                id="cf-numero"
                type="text"
                placeholder="Ex.: 1250"
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
                required
              />
            </div>

            <div className="cf-field">
              <label htmlFor="cf-bairro">Bairro *</label>
              <input
                id="cf-bairro"
                type="text"
                placeholder="Ex.: Taquaral"
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                required
              />
            </div>

            <div className="cf-field">
              <label htmlFor="cf-cidade">Cidade / UF *</label>
              <input
                id="cf-cidade"
                type="text"
                placeholder="Ex.: Campinas / SP"
                value={cidadeUf}
                onChange={(e) => setCidadeUf(e.target.value)}
                required
              />
            </div>

            <div className="cf-field cf-full">
              <label htmlFor="cf-complemento">Complemento (opcional)</label>
              <input
                id="cf-complemento"
                type="text"
                placeholder="Ex.: Apto 42, Bloco B, Condomínio Residencial"
                value={complemento}
                onChange={(e) => setComplemento(e.target.value)}
              />
            </div>
          </div>

          {error && <p className="cf-error">{error}</p>}

          <div className="cf-actions">
            <button type="button" className="cf-btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="cf-btn-primary">
              {isEditing ? 'Salvar Alterações' : 'Salvar e Abrir Orçamentos'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ClientFormModal;