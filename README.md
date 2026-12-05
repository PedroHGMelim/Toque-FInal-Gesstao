# Toque Final Gesstão

Sistema web desenvolvido para centralizar a gestão de clientes, endereços de obras e geração de orçamentos personalizados para a empresa **Toque Final Gesso**.

---

## 1. Nome do Projeto
**Toque Final Gesstão**

---

## 2. Integrante
* **Nome:** Pedro Henrique Giannaccini Melim
* **RM:** 20240320
* **Instituição:** Etec Bento Quirino — 3º DS-AMS (Desenvolvimento de Sistemas — Articulado Médio Superior)

---

## 3. Descrição do Projeto
A **Toque Final Gesso** atua no segmento de acabamentos e construção a seco, oferecendo serviços especializados em **Drywall, Forros, Divisórias, , Decoração: Molduras, Sancas, Boiserie, Gesso Liso, Forros, Placas 3D, Gesso Acartonado, Forro Mineral, PVC e Tratamento Termoacústico**.

No dia a dia operacional, o controle descentralizado de dados de clientes, locais de obra e propostas comerciais dificulta o acompanhamento de orçamentos e atrasa o atendimento. O **Toque Final Gesstão** foi desenvolvido para solucionar esse cenário, reunindo em uma interface web simples, responsiva e alinhada à identidade visual da empresa:

* Autenticação de usuários (cadastro, login, persistência do último e-mail utilizado e redefinição de senha);
* Cadastro e edição completa de clientes (CPF/CNPJ e telefone com máscaras automáticas, além do endereço completo da obra);
* Pesquisa inteligente em tempo real por nome, CPF/CNPJ, telefone ou número do orçamento (com redirecionamento direto em caso de correspondência exata) e filtro por status;
* Criação e gerenciamento de múltiplos orçamentos por cliente com numeração automática (`ORC-1001`, `ORC-1002`, etc.), catálogo dos serviços reais da empresa, cálculo automático de subtotais e total geral, controle de status, contato rápido via WhatsApp e geração de folha limpa para **impressão / exportação em PDF**.

---

## 4. Objetivos
* **Centralizar informações:** Reunir cadastro de clientes, contatos, endereços de obras e histórico de orçamentos em um único sistema.
* **Agilizar a emissão de orçamentos:** Permitir a montagem rápida de propostas com múltiplos itens, serviços pré-cadastrados da empresa e cálculo automático de valores.
* **Padronizar a apresentação comercial:** Oferecer layout de impressão/PDF profissional com a marca da Toque Final Gesso e campos para aprovação do cliente.
* **Facilitar o acompanhamento comercial:** Controlar o andamento de cada proposta por status (`Em Análise`, `Aprovado`, `Em Execução`, `Concluído` e `Recusado`).
* **Garantir acessibilidade e responsividade:** Entregar uma aplicação funcional tanto em computadores desktop quanto em dispositivos móveis.

---

## 5. Metodologia
O desenvolvimento do projeto seguiu etapas estruturadas:

1. **Levantamento de Requisitos e Identidade Visual:** Mapeamento do fluxo de atendimento e do portfólio de serviços da empresa Toque Final Gesso, definindo a paleta oficial de cores (`#9b87d3`, `#6f42c1`, `#2d1b4e`, `#262626`, `#efefef` e `#ffffff`).
2. **Prototipação no Figma:** Criação das telas de Login, Cadastro, Redefinição de Senha e Home, validando hierarquia visual, legibilidade e fluxo de navegação.
3. **Desenvolvimento Front-end Componentizado:** Construção da aplicação como Single Page Application (SPA) utilizando React 19, Vite e React Router DOM 7, com proteção de rotas privadas e estilização modular em CSS3 puro.
4. **Camada de Serviços e Persistência Local:** Implementação de módulo dedicado (`src/services/storage.js`) para gerenciamento de usuários, sessão ativa, clientes e orçamentos via `localStorage`, incluindo dados iniciais de demonstração (*seed*) e utilitários de formatação (`src/utils/formatters.js`).
5. **Validação e Deploy:** Testes funcionais de fluxos de cadastro, busca inteligente, cálculos de orçamento, responsividade e impressão em PDF, preparando a aplicação para build e hospedagem em nuvem.

---

## 6. Tecnologias Utilizadas
* **React 19** — Construção da interface declarativa e gerenciamento de estados.
* **Vite** — Empacotador (*bundler*) e servidor de desenvolvimento de alta performance.
* **React Router DOM 7** — Roteamento SPA e proteção de rotas autenticadas.
* **CSS3 Puro** — Estilização responsiva fiel ao protótipo do Figma e folha de estilos dedicada para impressão (`@media print`).
* **Web Storage API (`localStorage`)** — Armazenamento estruturado no navegador para usuários, sessão, clientes e orçamentos.
* **Apoio de Inteligência Artificial** — Utilizado como suporte no desenvolvimento, estruturação de componentes, refinamento de lógica e documentação do projeto.

---

## 7. Aplicação Online e Ambiente de Implementação

* **Link da Aplicação Online:** `[INSIRA AQUI O LINK DA HOSPEDAGEM — EX.: https://toque-final-gesstao.vercel.app]`
* **Repositório GitHub:** `https://github.com/Toque-Final-Gesstao/projeto-PWIII`
* **Ambiente de Implementação:** Aplicação **SPA (Single Page Application)** compilada com **Vite** (`npm run build`) e hospedada em nuvem via **CDN** (como Vercel ou Netlify), executada diretamente no navegador do cliente com persistência local em `localStorage`.

> **Observação para deploy na Vercel/Netlify:** Caso utilize rotas diretas (como `/Home` ou `/Cliente/:id`) em produção, adicione um arquivo `vercel.json` na raiz do projeto com rewrite para `/index.html` para evitar erro 404 ao recarregar páginas internas.

---

## Como Executar Localmente

```bash
# 1. Instalar as dependências
npm install

# 2. Iniciar o servidor de desenvolvimento
npm run dev

# 3. Gerar o build de produção
npm run build