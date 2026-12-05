import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import logo from '../assets/logo_toque-final-104h.png';
import {
  addBudgetToClient,
  BUDGET_STATUSES,
  deleteBudgetFromClient,
  deleteClient,
  getClientById,
  getSessionUser,
  logoutUser,
  SERVICE_CATALOG,
  updateBudgetInClient,
  updateBudgetStatus,
} from '../services/storage';
import {
  buildWhatsAppLink,
  formatCurrency,
  formatDate,
} from '../utils/formatters';
import ClientFormModal from './ClientFormModal';
import '../styles/ClientDetailsScreen.css';

const CUSTOM_SERVICE_VALUE = '__CUSTOM__';

function createEmptyItem() {
  return {
    tempId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    selectedCatalog: SERVICE_CATALOG[0],
    customService: '',
    descricao: '',
    unidade: 'm²',
    quantidade: '',
    valorUnitario: '',
  };
}

function getStatusClass(status) {
  switch (status) {
    case 'Aprovado':
      return 'status-aprovado';
    case 'Em Execução':
      return 'status-execucao';
    case 'Concluído':
      return 'status-concluido';
    case 'Recusado':
      return 'status-recusado';
    default:
      return 'status-analise';
  }
}

function ClientDetailsScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = getSessionUser();

  const [client, setClient] = useState(() => getClientById(id));
  const [showEditClientModal, setShowEditClientModal] = useState(false);

  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [editingBudgetId, setEditingBudgetId] = useState(null);
  const [budgetStatus, setBudgetStatus] = useState('Em Análise');
  const [prazoExecucao, setPrazoExecucao] = useState('');
  const [formaPagamento, setFormaPagamento] = useState('');
  const [validadeOrcamento, setValidadeOrcamento] = useState('');
  const [naoInclusos, setNaoInclusos] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [itens, setItens] = useState(() => [createEmptyItem()]);
  const [formError, setFormError] = useState('');

  const [budgetToPrint, setBudgetToPrint] = useState(null);

  useEffect(() => {
    if (!budgetToPrint) return undefined;

    const handleAfterPrint = () => {
      setBudgetToPrint(null);
    };

    window.addEventListener('afterprint', handleAfterPrint);
    const timer = setTimeout(() => {
      window.print();
    }, 120);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [budgetToPrint]);

  const handleLogout = () => {
    logoutUser();
    navigate('/', { replace: true });
  };

  if (!client) {
    return (
      <div className="details-page">
        <header className="details-header no-print">
          <img
            src={logo}
            alt="Logo Toque Final Gesso"
            className="details-logo"
            onClick={() => navigate('/Home')}
          />
        </header>
        <main className="details-main not-found-box">
          <h1>Cliente não encontrado</h1>
          <p>O registro solicitado não existe ou foi removido.</p>
          <button
            type="button"
            className="btn-purple"
            onClick={() => navigate('/Home')}
          >
            Voltar para Home
          </button>
        </main>
      </div>
    );
  }

  const handleDeleteClient = () => {
    const confirmed = window.confirm(
      `Tem certeza que deseja excluir o cliente "${client.nome}" e todos os seus orçamentos? Esta ação não poderá ser desfeita.`
    );
    if (!confirmed) return;

    deleteClient(client.id);
    navigate('/Home', { replace: true });
  };

  const resetBudgetForm = () => {
    setEditingBudgetId(null);
    setBudgetStatus('Em Análise');
    setPrazoExecucao('');
    setFormaPagamento('');
    setValidadeOrcamento('');
    setNaoInclusos('');
    setObservacoes('');
    setItens([createEmptyItem()]);
    setFormError('');
    setShowBudgetForm(false);
  };

  const openNewBudgetForm = () => {
    setEditingBudgetId(null);
    setBudgetStatus('Em Análise');
    setPrazoExecucao('');
    setFormaPagamento('');
    setValidadeOrcamento('');
    setNaoInclusos('');
    setObservacoes('');
    setItens([createEmptyItem()]);
    setFormError('');
    setShowBudgetForm(true);
  };

  const openEditBudgetForm = (budget) => {
    setEditingBudgetId(budget.id);
    setBudgetStatus(budget.status || 'Em Análise');
    setPrazoExecucao(budget.prazoExecucao || '');
    setFormaPagamento(budget.formaPagamento || '');
    setValidadeOrcamento(budget.validadeOrcamento || '');
    setNaoInclusos(budget.naoInclusos || '');
    setObservacoes(budget.observacoes || '');
    setItens(
      (budget.itens || []).map((item) => {
        const isCatalog = SERVICE_CATALOG.includes(item.servico);
        return {
          tempId: item.id || `${Date.now()}-${Math.random()}`,
          selectedCatalog: isCatalog ? item.servico : CUSTOM_SERVICE_VALUE,
          customService: isCatalog ? '' : item.servico,
          descricao: item.descricao || '',
          unidade: item.unidade || 'm²',
          quantidade: String(item.quantidade ?? ''),
          valorUnitario: String(item.valorUnitario ?? ''),
        };
      })
    );
    setFormError('');
    setShowBudgetForm(true);
    window.scrollTo({ top: 260, behavior: 'smooth' });
  };

  const handleItemChange = (tempId, field, value) => {
    setItens((prev) =>
      prev.map((item) => (item.tempId === tempId ? { ...item, [field]: value } : item))
    );
  };

  const handleAddItemRow = () => {
    setItens((prev) => [...prev, createEmptyItem()]);
  };

  const handleRemoveItemRow = (tempId) => {
    setItens((prev) => (prev.length > 1 ? prev.filter((item) => item.tempId !== tempId) : prev));
  };

  const totalPreview = itens.reduce((sum, item) => {
    const qty = Number(item.quantidade) || 0;
    const price = Number(item.valorUnitario) || 0;
    return sum + qty * price;
  }, 0);

  const handleBudgetSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    const preparedItems = [];
    for (let i = 0; i < itens.length; i += 1) {
      const row = itens[i];
      const serviceName =
        row.selectedCatalog === CUSTOM_SERVICE_VALUE
          ? row.customService.trim()
          : row.selectedCatalog;

      if (!serviceName) {
        setFormError(`Informe o nome do serviço personalizado no item ${i + 1}.`);
        return;
      }

      if (!row.descricao.trim()) {
        setFormError(`Informe a descrição do ambiente/serviço no item ${i + 1}.`);
        return;
      }

      const quantidade = Number(row.quantidade);
      const valorUnitario = Number(row.valorUnitario);

      if (Number.isNaN(quantidade) || quantidade <= 0) {
        setFormError(`Informe uma metragem/quantidade válida no item ${i + 1}.`);
        return;
      }

      if (Number.isNaN(valorUnitario) || valorUnitario < 0) {
        setFormError(`Informe um valor unitário válido no item ${i + 1}.`);
        return;
      }

      preparedItems.push({
        id: row.tempId,
        servico: serviceName,
        descricao: row.descricao.trim(),
        unidade: row.unidade || 'm²',
        quantidade,
        valorUnitario,
      });
    }

    if (!prazoExecucao.trim()) {
      setFormError('Informe o prazo de execução do serviço.');
      return;
    }

    if (!formaPagamento.trim()) {
      setFormError('Informe a forma de pagamento.');
      return;
    }

    if (!validadeOrcamento.trim()) {
      setFormError('Informe a validade do orçamento.');
      return;
    }

    const payload = {
      status: budgetStatus,
      prazoExecucao,
      formaPagamento,
      validadeOrcamento,
      naoInclusos,
      observacoes,
      itens: preparedItems,
    };

    if (editingBudgetId) {
      const updated = updateBudgetInClient(client.id, editingBudgetId, payload);
      setClient(updated);
    } else {
      const result = addBudgetToClient(client.id, payload);
      setClient(result.client);
    }

    resetBudgetForm();
  };

  const handleQuickStatusChange = (budgetId, newStatus) => {
    const updated = updateBudgetStatus(client.id, budgetId, newStatus);
    setClient(updated);
  };

  const handleDeleteBudget = (budget) => {
    const confirmed = window.confirm(
      `Deseja realmente excluir o orçamento ${budget.numero}?`
    );
    if (!confirmed) return;

    const updated = deleteBudgetFromClient(client.id, budget.id);
    setClient(updated);
    if (editingBudgetId === budget.id) {
      resetBudgetForm();
    }
  };

  const enderecoFormatado = `${client.endereco.rua}, ${client.endereco.numero}${
    client.endereco.complemento ? ` — ${client.endereco.complemento}` : ''
  } • ${client.endereco.bairro} • ${client.endereco.cidadeUf}`;

  return (
    <div className="details-page">
      {/* CONTEÚDO DE TELA (oculto na impressão) */}
      <div className="no-print details-screen-wrapper">
        <header className="details-header">
          <img
            src={logo}
            alt="Logo Toque Final Gesso"
            className="details-logo"
            onClick={() => navigate('/Home')}
          />
        </header>

        <nav className="details-subbar">
          <button
            type="button"
            className="btn-back-home"
            onClick={() => navigate('/Home')}
          >
            ← Voltar para Home
          </button>

          <div className="details-user-info">
            <span>
              Usuário: <strong>{user?.name || 'Usuário'}</strong>
            </span>
            <button
              type="button"
              className="details-logout-btn"
              onClick={handleLogout}
            >
              Sair
            </button>
          </div>
        </nav>

        <main className="details-main">
          {/* CARD DE DADOS DO CLIENTE */}
          <section className="client-profile-card">
            <div className="client-profile-top">
              <div>
                <span className="client-badge">Ficha do Cliente</span>
                <h1>{client.nome}</h1>
              </div>

              <div className="client-profile-actions">
                <button
                  type="button"
                  className="btn-outline-purple"
                  onClick={() => setShowEditClientModal(true)}
                >
                  Editar Dados do Cliente
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={handleDeleteClient}
                >
                  Excluir Cliente
                </button>
              </div>
            </div>

            <div className="client-profile-grid">
              <div className="profile-info-item">
                <span className="info-label">CPF / CNPJ</span>
                <span className="info-value">{client.cpfCnpj}</span>
              </div>

              <div className="profile-info-item">
                <span className="info-label">Telefone / WhatsApp</span>
                <div className="phone-whatsapp-row">
                  <span className="info-value">{client.telefone}</span>
                  <a
                    href={buildWhatsAppLink(client.telefone, client.nome)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="whatsapp-link-btn"
                  >
                    WhatsApp
                  </a>
                </div>
              </div>

              <div className="profile-info-item profile-info-full">
                <span className="info-label">Endereço da Obra</span>
                <span className="info-value">{enderecoFormatado}</span>
              </div>
            </div>
          </section>

          {/* CABEÇALHO DA SEÇÃO DE ORÇAMENTOS */}
          <section className="budgets-header-bar">
            <div>
              <h2>Orçamentos do Cliente ({(client.orcamentos || []).length})</h2>
              <p>Gerencie propostas, status de obra e gere versões prontas para impressão/PDF.</p>
            </div>

            {!showBudgetForm && (
              <button
                type="button"
                className="btn-purple"
                onClick={openNewBudgetForm}
              >
                + Novo Orçamento
              </button>
            )}
          </section>

          {/* FORMULÁRIO DE NOVO / EDIÇÃO DE ORÇAMENTO */}
          {showBudgetForm && (
            <section className="budget-form-card">
              <div className="budget-form-header">
                <h3>{editingBudgetId ? 'Editar Orçamento' : 'Criar Novo Orçamento'}</h3>
                <button
                  type="button"
                  className="budget-form-close"
                  onClick={resetBudgetForm}
                >
                  Cancelar
                </button>
              </div>

              <form onSubmit={handleBudgetSubmit} className="budget-form">
                <div className="budget-items-list">
                  {itens.map((row, index) => {
                    const subtotal =
                      (Number(row.quantidade) || 0) * (Number(row.valorUnitario) || 0);

                    return (
                      <div key={row.tempId} className="budget-item-row">
                        <div className="budget-item-row-header">
                          <strong>Item #{index + 1}</strong>
                          {itens.length > 1 && (
                            <button
                              type="button"
                              className="remove-item-btn"
                              onClick={() => handleRemoveItemRow(row.tempId)}
                            >
                              Remover item
                            </button>
                          )}
                        </div>

                        <div className="budget-item-grid">
                          <div className="bf-field bf-full">
                            <label htmlFor={`service-${row.tempId}`}>
                              Serviço (Toque Final Gesso) *
                            </label>
                            <select
                              id={`service-${row.tempId}`}
                              value={row.selectedCatalog}
                              onChange={(e) =>
                                handleItemChange(
                                  row.tempId,
                                  'selectedCatalog',
                                  e.target.value
                                )
                              }
                            >
                              {SERVICE_CATALOG.map((service) => (
                                <option key={service} value={service}>
                                  {service}
                                </option>
                              ))}
                              <option value={CUSTOM_SERVICE_VALUE}>
                                Outro (digitar serviço personalizado)
                              </option>
                            </select>
                          </div>

                          {row.selectedCatalog === CUSTOM_SERVICE_VALUE && (
                            <div className="bf-field bf-full">
                              <label htmlFor={`custom-${row.tempId}`}>
                                Nome do Serviço Personalizado *
                              </label>
                              <input
                                id={`custom-${row.tempId}`}
                                type="text"
                                placeholder="Ex.: Isolamento termoacústico com lã de vidro em divisória"
                                value={row.customService}
                                onChange={(e) =>
                                  handleItemChange(
                                    row.tempId,
                                    'customService',
                                    e.target.value
                                  )
                                }
                                required
                              />
                            </div>
                          )}

                          <div className="bf-field bf-full">
                            <label htmlFor={`desc-${row.tempId}`}>
                              Descrição do Ambiente / Detalhes do Serviço *
                            </label>
                            <input
                              id={`desc-${row.tempId}`}
                              type="text"
                              placeholder="Ex.: Sala de estar com forro de gesso acartonado, rebaixo de 15cm e cortineiro"
                              value={row.descricao}
                              onChange={(e) =>
                                handleItemChange(row.tempId, 'descricao', e.target.value)
                              }
                              required
                            />
                          </div>

                          <div className="bf-field">
                            <label htmlFor={`unit-${row.tempId}`}>Unidade</label>
                            <select
                              id={`unit-${row.tempId}`}
                              value={row.unidade}
                              onChange={(e) =>
                                handleItemChange(row.tempId, 'unidade', e.target.value)
                              }
                            >
                              <option value="m²">m² (Metragem)</option>
                              <option value="m linear">m linear</option>
                              <option value="un">un (Unidade)</option>
                              <option value="vb">vb (Verba)</option>
                            </select>
                          </div>

                          <div className="bf-field">
                            <label htmlFor={`qty-${row.tempId}`}>
                              Metragem / Quantidade *
                            </label>
                            <input
                              id={`qty-${row.tempId}`}
                              type="number"
                              step="0.01"
                              min="0.01"
                              placeholder="Ex.: 35.5"
                              value={row.quantidade}
                              onChange={(e) =>
                                handleItemChange(row.tempId, 'quantidade', e.target.value)
                              }
                              required
                            />
                          </div>

                          <div className="bf-field">
                            <label htmlFor={`price-${row.tempId}`}>
                              Valor Unitário (R$) *
                            </label>
                            <input
                              id={`price-${row.tempId}`}
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder="Ex.: 85.00"
                              value={row.valorUnitario}
                              onChange={(e) =>
                                handleItemChange(
                                  row.tempId,
                                  'valorUnitario',
                                  e.target.value
                                )
                              }
                              required
                            />
                          </div>

                          <div className="bf-field bf-subtotal">
                            <span>Subtotal do item</span>
                            <strong>{formatCurrency(subtotal)}</strong>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className="add-item-row-btn"
                  onClick={handleAddItemRow}
                >
                  + Adicionar outro item ao orçamento
                </button>

                {/* CONDIÇÕES COMERCIAIS E EXCLUSÕES */}
                <div className="budget-conditions-section">
                  <h4>Condições Comerciais e Exclusões</h4>

                  <div className="budget-meta-grid">
                    <div className="bf-field">
                      <label htmlFor="budget-prazo">Prazo de Execução *</label>
                      <input
                        id="budget-prazo"
                        type="text"
                        placeholder="Ex.: 4 dias úteis após aprovação"
                        value={prazoExecucao}
                        onChange={(e) => setPrazoExecucao(e.target.value)}
                        required
                      />
                    </div>

                    <div className="bf-field">
                      <label htmlFor="budget-validade">Validade do Orçamento *</label>
                      <input
                        id="budget-validade"
                        type="text"
                        placeholder="Ex.: 15 dias corridos"
                        value={validadeOrcamento}
                        onChange={(e) => setValidadeOrcamento(e.target.value)}
                        required
                      />
                    </div>

                    <div className="bf-field bf-full">
                      <label htmlFor="budget-pagamento">Forma de Pagamento *</label>
                      <input
                        id="budget-pagamento"
                        type="text"
                        placeholder="Ex.: 50% de entrada via PIX e 50% na entrega da obra (ou cartão em até 3x)"
                        value={formaPagamento}
                        onChange={(e) => setFormaPagamento(e.target.value)}
                        required
                      />
                    </div>

                    <div className="bf-field bf-full">
                      <label htmlFor="budget-nao-inclusos">
                        Itens Não Inclusos no Orçamento
                      </label>
                      <textarea
                        id="budget-nao-inclusos"
                        rows={3}
                        placeholder="Descreva o que NÃO faz parte deste orçamento. Ex.: Pintura, mão de obra elétrica, demolição, remoção de entulho, móveis, luminárias..."
                        value={naoInclusos}
                        onChange={(e) => setNaoInclusos(e.target.value)}
                      />
                    </div>

                    <div className="bf-field">
                      <label htmlFor="budget-status">Status do Orçamento</label>
                      <select
                        id="budget-status"
                        value={budgetStatus}
                        onChange={(e) => setBudgetStatus(e.target.value)}
                      >
                        {BUDGET_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="budget-total-box">
                      <span>Total Geral do Orçamento</span>
                      <strong>{formatCurrency(totalPreview)}</strong>
                    </div>

                    <div className="bf-field bf-full">
                      <label htmlFor="budget-obs">
                        Observações Técnicas Adicionais (opcional)
                      </label>
                      <textarea
                        id="budget-obs"
                        rows={2}
                        placeholder="Ex.: Materiais inclusos, horário permitido de obra no condomínio, especificações extras..."
                        value={observacoes}
                        onChange={(e) => setObservacoes(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {formError && <p className="bf-error">{formError}</p>}

                <div className="bf-submit-row">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={resetBudgetForm}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn-purple">
                    {editingBudgetId ? 'Atualizar Orçamento' : 'Salvar Orçamento'}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* LISTA DE ORÇAMENTOS DO CLIENTE */}
          {(client.orcamentos || []).length === 0 ? (
            <div className="budgets-empty-card">
              <p>Este cliente ainda não possui nenhum orçamento registrado.</p>
              {!showBudgetForm && (
                <button
                  type="button"
                  className="btn-purple"
                  onClick={openNewBudgetForm}
                >
                  Criar Primeiro Orçamento
                </button>
              )}
            </div>
          ) : (
            <div className="budgets-list">
              {(client.orcamentos || []).map((budget) => (
                <article key={budget.id} className="budget-card">
                  <div className="budget-card-header">
                    <div className="budget-title-group">
                      <span className="budget-number-badge">{budget.numero}</span>
                      <span className="budget-date">
                        Criado em {formatDate(budget.dataCriacao)}
                      </span>
                    </div>

                    <div className="budget-status-control">
                      <label htmlFor={`status-${budget.id}`}>Status:</label>
                      <select
                        id={`status-${budget.id}`}
                        className={`status-select ${getStatusClass(budget.status)}`}
                        value={budget.status}
                        onChange={(e) =>
                          handleQuickStatusChange(budget.id, e.target.value)
                        }
                      >
                        {BUDGET_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="budget-table-wrapper">
                    <table className="budget-items-table">
                      <thead>
                        <tr>
                          <th>Serviço / Descrição</th>
                          <th>Qtd / Medida</th>
                          <th>Valor Unit.</th>
                          <th>Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(budget.itens || []).map((item) => (
                          <tr key={item.id}>
                            <td>
                              <div className="table-service-name">{item.servico}</div>
                              <div className="table-service-desc">{item.descricao}</div>
                            </td>
                            <td>
                              {item.quantidade} {item.unidade}
                            </td>
                            <td>{formatCurrency(item.valorUnitario)}</td>
                            <td className="table-subtotal">
                              {formatCurrency(item.quantidade * item.valorUnitario)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* CONDIÇÕES COMERCIAIS DO ORÇAMENTO */}
                  {(budget.prazoExecucao ||
                    budget.formaPagamento ||
                    budget.validadeOrcamento) && (
                    <div className="budget-conditions-grid">
                      {budget.prazoExecucao && (
                        <div className="condition-box">
                          <span className="condition-label">Prazo de Execução</span>
                          <span className="condition-value">{budget.prazoExecucao}</span>
                        </div>
                      )}
                      {budget.validadeOrcamento && (
                        <div className="condition-box">
                          <span className="condition-label">Validade do Orçamento</span>
                          <span className="condition-value">
                            {budget.validadeOrcamento}
                          </span>
                        </div>
                      )}
                      {budget.formaPagamento && (
                        <div className="condition-box condition-box-full">
                          <span className="condition-label">Forma de Pagamento</span>
                          <span className="condition-value">{budget.formaPagamento}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {budget.naoInclusos && (
                    <div className="budget-exclusions">
                      <strong>Itens NÃO inclusos neste orçamento:</strong>{' '}
                      {budget.naoInclusos}
                    </div>
                  )}

                  {budget.observacoes && (
                    <div className="budget-notes">
                      <strong>Observações técnicas:</strong> {budget.observacoes}
                    </div>
                  )}

                  <div className="budget-card-footer">
                    <div className="budget-card-actions">
                      <button
                        type="button"
                        className="btn-print"
                        onClick={() => setBudgetToPrint(budget)}
                      >
                        Imprimir / Gerar PDF
                      </button>
                      <button
                        type="button"
                        className="btn-edit-sm"
                        onClick={() => openEditBudgetForm(budget)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn-delete-sm"
                        onClick={() => handleDeleteBudget(budget)}
                      >
                        Excluir
                      </button>
                    </div>

                    <div className="budget-card-total">
                      <span>Total:</span>
                      <strong>{formatCurrency(budget.valorTotal)}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>

        <footer className="details-footer">
          <span>Toque Final Gesso — Gestão de Clientes e Orçamentos</span>
        </footer>
      </div>

      {/* MODAL DE EDIÇÃO DO CLIENTE */}
      {showEditClientModal && (
        <ClientFormModal
          clientToEdit={client}
          onClose={() => setShowEditClientModal(false)}
          onSaved={(updatedClient) => {
            setClient(updatedClient);
            setShowEditClientModal(false);
          }}
        />
      )}

      {/* FOLHA LIMPA DE IMPRESSÃO / PDF */}
      {budgetToPrint && (
        <section className="print-only-sheet">
          <div className="print-header">
            <img src={logo} alt="Toque Final Gesso" className="print-logo" />
            <div className="print-company-meta">
              <h1>ORÇAMENTO DE SERVIÇOS</h1>
              <p>
                Drywall (Gesso Acartonado) • Forros • Divisórias • Decoração: Molduras, Sancas e Boiserie • Gesso Liso • Placas 3D • Forro Mineral • PVC • Tratamento Termoacústico
              </p>
            </div>
            <div className="print-doc-meta">
              <strong>{budgetToPrint.numero}</strong>
              <span>Data: {formatDate(budgetToPrint.dataCriacao)}</span>
              <span>Status: {budgetToPrint.status}</span>
            </div>
          </div>

          <div className="print-client-box">
            <h2>Dados do Cliente e Obra</h2>
            <p>
              <strong>Cliente:</strong> {client.nome}
            </p>
            <p>
              <strong>CPF/CNPJ:</strong> {client.cpfCnpj} &nbsp;|&nbsp;{' '}
              <strong>Telefone:</strong> {client.telefone}
            </p>
            <p>
              <strong>Endereço da Obra:</strong> {enderecoFormatado}
            </p>
          </div>

          <table className="print-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Serviço e Descrição</th>
                <th>Qtd.</th>
                <th>Unitário</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {(budgetToPrint.itens || []).map((item, idx) => (
                <tr key={item.id}>
                  <td>{idx + 1}</td>
                  <td>
                    <strong>{item.servico}</strong>
                    <br />
                    <span>{item.descricao}</span>
                  </td>
                  <td>
                    {item.quantidade} {item.unidade}
                  </td>
                  <td>{formatCurrency(item.valorUnitario)}</td>
                  <td>{formatCurrency(item.quantidade * item.valorUnitario)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={4} className="print-total-label">
                  VALOR TOTAL DO ORÇAMENTO
                </td>
                <td className="print-total-value">
                  {formatCurrency(budgetToPrint.valorTotal)}
                </td>
              </tr>
            </tfoot>
          </table>

          {(budgetToPrint.prazoExecucao ||
            budgetToPrint.formaPagamento ||
            budgetToPrint.validadeOrcamento) && (
            <div className="print-conditions-box">
              <h3>Condições Comerciais</h3>
              {budgetToPrint.prazoExecucao && (
                <p>
                  <strong>Prazo de Execução:</strong> {budgetToPrint.prazoExecucao}
                </p>
              )}
              {budgetToPrint.formaPagamento && (
                <p>
                  <strong>Forma de Pagamento:</strong> {budgetToPrint.formaPagamento}
                </p>
              )}
              {budgetToPrint.validadeOrcamento && (
                <p>
                  <strong>Validade do Orçamento:</strong> {budgetToPrint.validadeOrcamento}
                </p>
              )}
            </div>
          )}

          {budgetToPrint.naoInclusos && (
            <div className="print-exclusions-box">
              <h3>Itens Não Inclusos neste Orçamento</h3>
              <p>{budgetToPrint.naoInclusos}</p>
            </div>
          )}

          {budgetToPrint.observacoes && (
            <div className="print-notes">
              <h3>Observações Técnicas</h3>
              <p>{budgetToPrint.observacoes}</p>
            </div>
          )}

          <div className="print-signatures">
            <div className="print-sig-line">
              <span>Toque Final Gesso</span>
              <small>Responsável Técnico / Comercial</small>
            </div>
            <div className="print-sig-line">
              <span>{client.nome}</span>
              <small>Aprovação do Cliente</small>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default ClientDetailsScreen;