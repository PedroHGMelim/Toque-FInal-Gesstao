const KEYS = {
  USERS: 'tfg_users',
  SESSION: 'tfg_session',
  CLIENTS: 'tfg_clients',
  BUDGET_SEQ: 'tfg_budget_seq',
};

export const SERVICE_CATALOG = [
  'Drywall / Gesso Acartonado - Forros',
  'Drywall / Gesso Acartonado - Divisórias',
  'Decoração (Molduras, Sancas e Boiserie)',
  'Gesso Liso (Revestimento de Parede ou Teto)',
  'Placas 3D (Revestimento em Gesso 3D)',
  'Forro Mineral',
  'Forro PVC',
  'Tratamento Termoacústico',
];

export const BUDGET_STATUSES = [
  'Em Análise',
  'Aprovado',
  'Em Execução',
  'Concluído',
  'Recusado',
];

const SEED_CLIENTS = [
  {
    id: 'cli-seed-1',
    nome: 'Mariana Oliveira Arquitetura Ltda',
    cpfCnpj: '34.567.890/0001-12',
    telefone: '(19) 99142-8830',
    endereco: {
      rua: 'Rua Conceição',
      numero: '485',
      bairro: 'Cambuí',
      cidadeUf: 'Campinas / SP',
      complemento: 'Sala 32 - Ed. Prime Office',
    },
    createdAt: '2026-10-15T14:20:00.000Z',
    orcamentos: [
      {
        id: 'orc-seed-1001',
        numero: 'ORC-1001',
        dataCriacao: '2026-10-16T10:30:00.000Z',
        status: 'Aprovado',
        prazoExecucao: '4 dias úteis após confirmação do pedido',
        formaPagamento: '50% de entrada (PIX/Transferência) e 50% na conclusão da obra',
        validadeOrcamento: '15 dias corridos',
        naoInclusos:
          'Pintura, mão de obra elétrica (passagem de fios e instalação de luminárias), demolição e retirada de entulho.',
        observacoes:
          'Inclui chapas de gesso acartonado, perfis metálicos galvanizados, parafusos, massa para juntas e fita telada.',
        itens: [
          {
            id: 'item-1',
            servico: 'Drywall / Gesso Acartonado - Forros',
            descricao: 'Forro rebaixado com cortineiro iluminado na recepção e sala de reuniões',
            unidade: 'm²',
            quantidade: 48,
            valorUnitario: 95,
          },
          {
            id: 'item-2',
            servico: 'Placas 3D (Revestimento em Gesso 3D)',
            descricao: 'Parede principal da recepção modelo onda 3D',
            unidade: 'm²',
            quantidade: 12,
            valorUnitario: 135,
          },
        ],
        valorTotal: 6180,
      },
    ],
  },
  {
    id: 'cli-seed-2',
    nome: 'Carlos Eduardo Mendes',
    cpfCnpj: '382.419.658-09',
    telefone: '(19) 98765-4321',
    endereco: {
      rua: 'Avenida Dr. Moraes Salles',
      numero: '1290',
      bairro: 'Nova Campinas',
      cidadeUf: 'Campinas / SP',
      complemento: 'Apto 74 - Torre B',
    },
    createdAt: '2026-11-02T09:15:00.000Z',
    orcamentos: [
      {
        id: 'orc-seed-1002',
        numero: 'ORC-1002',
        dataCriacao: '2026-11-03T16:45:00.000Z',
        status: 'Em Análise',
        prazoExecucao: '3 dias úteis',
        formaPagamento: '40% no início da obra e 60% na entrega (PIX ou cartão em até 3x)',
        validadeOrcamento: '10 dias corridos',
        naoInclusos:
          'Pintura de acabamento, fiação e spots de LED, proteção/remoção de móveis e limpeza pós-obra.',
        observacoes:
          'Horário de obra do condomínio: 08h às 17h (segunda a sexta).',
        itens: [
          {
            id: 'item-3',
            servico: 'Gesso Liso (Revestimento de Parede ou Teto)',
            descricao: 'Aplicação de gesso liso em sala de estar, jantar e corredor',
            unidade: 'm²',
            quantidade: 65,
            valorUnitario: 42,
          },
          {
            id: 'item-4',
            servico: 'Decoração (Molduras, Sancas e Boiserie)',
            descricao: 'Sanca aberta com rasgo de luz na sala de TV e boiserie na parede de jantar',
            unidade: 'm linear',
            quantidade: 18,
            valorUnitario: 75,
          },
        ],
        valorTotal: 4080,
      },
    ],
  },
];

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/* ======================== AUTENTICAÇÃO ======================== */

export function getUsers() {
  return safeParse(localStorage.getItem(KEYS.USERS), []);
}

function saveUsers(users) {
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
}

export function registerUser({ name, email, password }) {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanName || !cleanEmail || !password) {
    return { ok: false, message: 'Preencha todos os campos obrigatórios.' };
  }

  if (password.length < 4) {
    return { ok: false, message: 'A senha deve ter pelo menos 4 caracteres.' };
  }

  const users = getUsers();
  const alreadyExists = users.some(
    (u) => u.email.toLowerCase() === cleanEmail
  );

  if (alreadyExists) {
    return { ok: false, message: 'Este e-mail já está cadastrado no sistema.' };
  }

  const newUser = {
    id: generateId('usr'),
    name: cleanName,
    email: cleanEmail,
    password,
    createdAt: new Date().toISOString(),
  };

  saveUsers([...users, newUser]);

  return {
    ok: true,
    message: 'Conta criada com sucesso! Redirecionando para o login...',
    user: newUser,
  };
}

export function loginUser({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const users = getUsers();

  const found = users.find(
    (u) => u.email.toLowerCase() === cleanEmail && u.password === password
  );

  if (!found) {
    return {
      ok: false,
      message: 'E-mail ou senha inválidos. Verifique seus dados ou crie uma conta.',
    };
  }

  const sessionUser = {
    id: found.id,
    name: found.name,
    email: found.email,
  };

  localStorage.setItem(KEYS.SESSION, JSON.stringify(sessionUser));

  return { ok: true, user: sessionUser };
}

export function resetUserPassword({ email, newPassword }) {
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanEmail || !newPassword) {
    return { ok: false, message: 'Preencha todos os campos.' };
  }

  if (newPassword.length < 4) {
    return { ok: false, message: 'A nova senha deve ter pelo menos 4 caracteres.' };
  }

  const users = getUsers();
  const userIndex = users.findIndex(
    (u) => u.email.toLowerCase() === cleanEmail
  );

  if (userIndex === -1) {
    return {
      ok: false,
      message: 'Nenhuma conta encontrada com o e-mail informado.',
    };
  }

  const updatedUsers = users.map((u, idx) =>
    idx === userIndex ? { ...u, password: newPassword } : u
  );

  saveUsers(updatedUsers);

  return {
    ok: true,
    message: 'Senha redefinida com sucesso! Redirecionando para o login...',
  };
}

export function getSessionUser() {
  return safeParse(localStorage.getItem(KEYS.SESSION), null);
}

export function logoutUser() {
  localStorage.removeItem(KEYS.SESSION);
}

/* ======================== CLIENTES ======================== */

function ensureSeededClients() {
  const raw = localStorage.getItem(KEYS.CLIENTS);
  if (raw === null) {
    localStorage.setItem(KEYS.CLIENTS, JSON.stringify(SEED_CLIENTS));
    if (localStorage.getItem(KEYS.BUDGET_SEQ) === null) {
      localStorage.setItem(KEYS.BUDGET_SEQ, '1002');
    }
    return SEED_CLIENTS;
  }
  return safeParse(raw, []);
}

export function getClients() {
  return ensureSeededClients();
}

function saveClients(clients) {
  localStorage.setItem(KEYS.CLIENTS, JSON.stringify(clients));
}

export function getClientById(id) {
  const clients = getClients();
  return clients.find((client) => client.id === id) || null;
}

export function createClient(clientData) {
  const clients = getClients();
  const newClient = {
    id: generateId('cli'),
    nome: clientData.nome.trim(),
    cpfCnpj: clientData.cpfCnpj.trim(),
    telefone: clientData.telefone.trim(),
    endereco: {
      rua: clientData.endereco.rua.trim(),
      numero: clientData.endereco.numero.trim(),
      bairro: clientData.endereco.bairro.trim(),
      cidadeUf: clientData.endereco.cidadeUf.trim(),
      complemento: (clientData.endereco.complemento || '').trim(),
    },
    createdAt: new Date().toISOString(),
    orcamentos: [],
  };

  saveClients([newClient, ...clients]);
  return newClient;
}

export function updateClient(id, clientData) {
  const clients = getClients();
  let updatedClient = null;

  const nextClients = clients.map((client) => {
    if (client.id !== id) return client;
    updatedClient = {
      ...client,
      nome: clientData.nome.trim(),
      cpfCnpj: clientData.cpfCnpj.trim(),
      telefone: clientData.telefone.trim(),
      endereco: {
        rua: clientData.endereco.rua.trim(),
        numero: clientData.endereco.numero.trim(),
        bairro: clientData.endereco.bairro.trim(),
        cidadeUf: clientData.endereco.cidadeUf.trim(),
        complemento: (clientData.endereco.complemento || '').trim(),
      },
    };
    return updatedClient;
  });

  saveClients(nextClients);
  return updatedClient;
}

export function deleteClient(id) {
  const clients = getClients();
  const nextClients = clients.filter((client) => client.id !== id);
  saveClients(nextClients);
}

/* ======================== ORÇAMENTOS ======================== */

function getNextBudgetNumber(clients) {
  let maxNumber = Number(localStorage.getItem(KEYS.BUDGET_SEQ)) || 1000;

  clients.forEach((client) => {
    (client.orcamentos || []).forEach((orc) => {
      const match = String(orc.numero || '').match(/(\d+)$/);
      if (match) {
        const parsed = Number(match[1]);
        if (parsed > maxNumber) {
          maxNumber = parsed;
        }
      }
    });
  });

  const nextNumber = maxNumber + 1;
  localStorage.setItem(KEYS.BUDGET_SEQ, String(nextNumber));
  return `ORC-${nextNumber}`;
}

function calculateTotal(itens = []) {
  return itens.reduce((sum, item) => {
    const qty = Number(item.quantidade) || 0;
    const unitPrice = Number(item.valorUnitario) || 0;
    return sum + qty * unitPrice;
  }, 0);
}

export function addBudgetToClient(clientId, budgetData) {
  const clients = getClients();
  const numero = getNextBudgetNumber(clients);

  const normalizedItems = budgetData.itens.map((item) => ({
    id: item.id || generateId('item'),
    servico: item.servico.trim(),
    descricao: item.descricao.trim(),
    unidade: item.unidade || 'm²',
    quantidade: Number(item.quantidade) || 0,
    valorUnitario: Number(item.valorUnitario) || 0,
  }));

  const newBudget = {
    id: generateId('orc'),
    numero,
    dataCriacao: new Date().toISOString(),
    status: budgetData.status || 'Em Análise',
    prazoExecucao: (budgetData.prazoExecucao || '').trim(),
    formaPagamento: (budgetData.formaPagamento || '').trim(),
    validadeOrcamento: (budgetData.validadeOrcamento || '').trim(),
    naoInclusos: (budgetData.naoInclusos || '').trim(),
    observacoes: (budgetData.observacoes || '').trim(),
    itens: normalizedItems,
    valorTotal: calculateTotal(normalizedItems),
  };

  let updatedClient = null;
  const nextClients = clients.map((client) => {
    if (client.id !== clientId) return client;
    updatedClient = {
      ...client,
      orcamentos: [newBudget, ...(client.orcamentos || [])],
    };
    return updatedClient;
  });

  saveClients(nextClients);
  return { client: updatedClient, budget: newBudget };
}

export function updateBudgetInClient(clientId, budgetId, budgetData) {
  const clients = getClients();

  const normalizedItems = budgetData.itens.map((item) => ({
    id: item.id || generateId('item'),
    servico: item.servico.trim(),
    descricao: item.descricao.trim(),
    unidade: item.unidade || 'm²',
    quantidade: Number(item.quantidade) || 0,
    valorUnitario: Number(item.valorUnitario) || 0,
  }));

  let updatedClient = null;
  const nextClients = clients.map((client) => {
    if (client.id !== clientId) return client;
    updatedClient = {
      ...client,
      orcamentos: (client.orcamentos || []).map((orc) => {
        if (orc.id !== budgetId) return orc;
        return {
          ...orc,
          status: budgetData.status || orc.status,
          prazoExecucao: (budgetData.prazoExecucao || '').trim(),
          formaPagamento: (budgetData.formaPagamento || '').trim(),
          validadeOrcamento: (budgetData.validadeOrcamento || '').trim(),
          naoInclusos: (budgetData.naoInclusos || '').trim(),
          observacoes: (budgetData.observacoes || '').trim(),
          itens: normalizedItems,
          valorTotal: calculateTotal(normalizedItems),
        };
      }),
    };
    return updatedClient;
  });

  saveClients(nextClients);
  return updatedClient;
}

export function updateBudgetStatus(clientId, budgetId, newStatus) {
  const clients = getClients();
  let updatedClient = null;

  const nextClients = clients.map((client) => {
    if (client.id !== clientId) return client;
    updatedClient = {
      ...client,
      orcamentos: (client.orcamentos || []).map((orc) =>
        orc.id === budgetId ? { ...orc, status: newStatus } : orc
      ),
    };
    return updatedClient;
  });

  saveClients(nextClients);
  return updatedClient;
}

export function deleteBudgetFromClient(clientId, budgetId) {
  const clients = getClients();
  let updatedClient = null;

  const nextClients = clients.map((client) => {
    if (client.id !== clientId) return client;
    updatedClient = {
      ...client,
      orcamentos: (client.orcamentos || []).filter((orc) => orc.id !== budgetId),
    };
    return updatedClient;
  });

  saveClients(nextClients);
  return updatedClient;
}