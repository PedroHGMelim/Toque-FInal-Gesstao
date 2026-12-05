import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo_toque-final-104h.png';
import {
  BUDGET_STATUSES,
  getClients,
  getSessionUser,
  logoutUser,
} from '../services/storage';
import { formatCurrency, onlyDigits } from '../utils/formatters';
import ClientFormModal from './ClientFormModal';
import '../styles/HomeScreen.css';

function HomeScreen() {
  const navigate = useNavigate();
  const user = getSessionUser();

  const [clients, setClients] = useState(() => getClients());
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('TODOS');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  const handleLogout = () => {
    logoutUser();
    navigate('/', { replace: true });
  };

  const filteredClients = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const queryDigits = onlyDigits(query);

    return clients.filter((client) => {
      const orcamentos = client.orcamentos || [];

      if (statusFilter === 'SEM_ORCAMENTO') {
        if (orcamentos.length > 0) return false;
      } else if (statusFilter !== 'TODOS') {
        const hasStatus = orcamentos.some((orc) => orc.status === statusFilter);
        if (!hasStatus) return false;
      }

      if (!query) return true;

      const matchName = client.nome.toLowerCase().includes(query);
      const matchCpfRaw = client.cpfCnpj.toLowerCase().includes(query);
      const matchPhoneRaw = client.telefone.toLowerCase().includes(query);
      const matchCpfDigits =
        queryDigits.length > 0 && onlyDigits(client.cpfCnpj).includes(queryDigits);
      const matchPhoneDigits =
        queryDigits.length > 0 && onlyDigits(client.telefone).includes(queryDigits);

      const matchBudget = orcamentos.some((orc) => {
        const numLower = String(orc.numero || '').toLowerCase();
        const numDigits = onlyDigits(orc.numero);
        const matchNum =
          numLower.includes(query) ||
          (queryDigits.length > 0 && numDigits.includes(queryDigits));

        const matchService = (orc.itens || []).some(
          (item) =>
            item.servico.toLowerCase().includes(query) ||
            item.descricao.toLowerCase().includes(query)
        );

        return matchNum || matchService;
      });

      return (
        matchName ||
        matchCpfRaw ||
        matchPhoneRaw ||
        matchCpfDigits ||
        matchPhoneDigits ||
        matchBudget
      );
    });
  }, [clients, searchTerm, statusFilter]);

  const handleSmartSearchSubmit = (e) => {
    e.preventDefault();
    const query = searchTerm.trim().toLowerCase();
    const queryDigits = onlyDigits(query);

    if (!query) return;

    const exactMatch = clients.find((client) => {
      const exactName = client.nome.trim().toLowerCase() === query;
      const exactCpf =
        queryDigits.length >= 11 && onlyDigits(client.cpfCnpj) === queryDigits;
      const exactPhone =
        queryDigits.length >= 10 && onlyDigits(client.telefone) === queryDigits;
      const exactBudget = (client.orcamentos || []).some((orc) => {
        const numLower = String(orc.numero || '').toLowerCase();
        const numDigits = onlyDigits(orc.numero);
        return (
          numLower === query ||
          (queryDigits.length >= 3 && numDigits === queryDigits)
        );
      });

      return exactBudget || exactCpf || exactPhone || exactName;
    });

    if (exactMatch) {
      navigate(`/Cliente/${exactMatch.id}`);
      return;
    }

    if (filteredClients.length === 1) {
      navigate(`/Cliente/${filteredClients[0].id}`);
    }
  };

  const handleClientCreated = (newClient) => {
    setClients(getClients());
    setShowAddModal(false);
    navigate(`/Cliente/${newClient.id}`);
  };

  const getServiceSummary = (client) => {
    const orcamentos = client.orcamentos || [];
    if (orcamentos.length === 0) {
      return 'Nenhum orçamento cadastrado ainda';
    }

    const latest = orcamentos[0];
    const firstItem = latest.itens?.[0];
    const serviceName = firstItem ? firstItem.servico : 'Serviço de gesso / drywall';

    if (orcamentos.length === 1) {
      return `${serviceName} • ${formatCurrency(latest.valorTotal)} (${latest.status})`;
    }

    return `${serviceName} (+${orcamentos.length - 1} outro(s) orçamento(s))`;
  };

  return (
    <div className="home-page">
      <header className="home-header">
        <img
          src={logo}
          alt="Logo Toque Final Gesso"
          className="home-logo"
          onClick={() => navigate('/Home')}
        />
      </header>

      <section className="home-action-bar">
        <div className="home-user-area">
          <span className="user-avatar-icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </span>
          <div className="user-welcome-text">
            <span>Bem vindo(a), <strong>{user?.name || 'Usuário'}</strong></span>
            <button type="button" className="home-logout-btn" onClick={handleLogout}>
              Sair
            </button>
          </div>
        </div>

        <div className="home-search-wrapper">
          <form className="home-search-bar" onSubmit={handleSmartSearchSubmit}>
            <button
              type="button"
              className={`search-icon-btn ${statusFilter !== 'TODOS' ? 'filter-active' : ''}`}
              onClick={() => setShowFilterMenu((prev) => !prev)}
              title="Filtrar por status do orçamento"
              aria-label="Filtrar por status do orçamento"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>

            <input
              type="text"
              className="home-search-input"
              placeholder="Pesquisar por nome, CPF/CNPJ, telefone ou nº do orçamento..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            {searchTerm && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchTerm('')}
                aria-label="Limpar busca"
              >
                ✕
              </button>
            )}

            <button
              type="submit"
              className="search-icon-btn"
              title="Pesquisar / Ir direto para correspondência exata"
              aria-label="Pesquisar"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
          </form>

          {showFilterMenu && (
            <div className="filter-dropdown">
              <div className="filter-dropdown-title">Filtrar por status:</div>
              <button
                type="button"
                className={statusFilter === 'TODOS' ? 'active' : ''}
                onClick={() => {
                  setStatusFilter('TODOS');
                  setShowFilterMenu(false);
                }}
              >
                Todos os clientes
              </button>
              {BUDGET_STATUSES.map((status) => (
                <button
                  key={status}
                  type="button"
                  className={statusFilter === status ? 'active' : ''}
                  onClick={() => {
                    setStatusFilter(status);
                    setShowFilterMenu(false);
                  }}
                >
                  {status}
                </button>
              ))}
              <button
                type="button"
                className={statusFilter === 'SEM_ORCAMENTO' ? 'active' : ''}
                onClick={() => {
                  setStatusFilter('SEM_ORCAMENTO');
                  setShowFilterMenu(false);
                }}
              >
                Sem orçamento
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          className="add-client-btn"
          onClick={() => setShowAddModal(true)}
          title="Adicionar novo cliente"
        >
          <span className="add-client-plus" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </span>
          <span className="add-client-label">(adicionar cliente)</span>
        </button>
      </section>

      <main className="home-main">
        {(searchTerm || statusFilter !== 'TODOS') && (
          <div className="home-filter-info">
            <span>
              Exibindo <strong>{filteredClients.length}</strong> de{' '}
              <strong>{clients.length}</strong> cliente(s)
              {statusFilter !== 'TODOS' && (
                <>
                  {' '}• Filtro:{' '}
                  <strong>
                    {statusFilter === 'SEM_ORCAMENTO' ? 'Sem orçamento' : statusFilter}
                  </strong>
                </>
              )}
            </span>
            <button
              type="button"
              className="clear-filters-link"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('TODOS');
              }}
            >
              Limpar filtros
            </button>
          </div>
        )}

        {filteredClients.length === 0 ? (
          <div className="home-empty-state">
            <h2>Nenhum cliente encontrado</h2>
            <p>
              {clients.length === 0
                ? 'Cadastre seu primeiro cliente para começar a gerar orçamentos personalizados.'
                : 'Não encontramos nenhum cliente ou orçamento com os critérios pesquisados.'}
            </p>
            <button
              type="button"
              className="home-empty-cta"
              onClick={() => setShowAddModal(true)}
            >
              + Adicionar cliente
            </button>
          </div>
        ) : (
          <div className="clients-grid">
            {filteredClients.map((client) => {
              const budgetNumbers = (client.orcamentos || []).map((o) => o.numero);

              return (
                <article
                  key={client.id}
                  className="client-card"
                  onClick={() => navigate(`/Cliente/${client.id}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/Cliente/${client.id}`);
                    }
                  }}
                >
                  <h2 className="client-card-name">{client.nome}</h2>

                  <div className="client-card-info">
                    <p>
                      <strong>CPF/CNPJ:</strong> {client.cpfCnpj}
                    </p>
                    <p>
                      <strong>Telefone:</strong> {client.telefone}
                    </p>
                    <p>
                      <strong>Orçamento(s):</strong>{' '}
                      {budgetNumbers.length > 0 ? (
                        <span className="budget-pills">
                          {budgetNumbers.map((num) => (
                            <span key={num} className="budget-pill">
                              {num}
                            </span>
                          ))}
                        </span>
                      ) : (
                        <span className="no-budget-tag">Sem orçamento</span>
                      )}
                    </p>
                  </div>

                  <p className="client-card-service">{getServiceSummary(client)}</p>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <footer className="home-footer">
        <span>Toque Final Gesso — Sistema de Gestão de Clientes e Orçamentos</span>
      </footer>

      {showAddModal && (
        <ClientFormModal
          onClose={() => setShowAddModal(false)}
          onSaved={handleClientCreated}
        />
      )}
    </div>
  );
}

export default HomeScreen;