# Roadmap de Estudo - Dicionário Dev

Aplicação web serverless para gerenciamento de roadmap de estudos com dicionário de termos técnicos, trilhas de aprendizado e sistema de gamificação.

## 🚀 Tecnologias

- **React 18** com **TypeScript**
- **Vite** - Build tool
- **React Router** - Roteamento
- **SQL.js** - SQLite no navegador (armazenamento local)
- **bcryptjs** - Hash de senhas
- **Lucide React** - Ícones

## 📋 Funcionalidades

### Autenticação
- Login e registro com email e senha
- Gerenciamento de sessão
- Alteração de email e senha no perfil

### Roadmap
- Visualização de progresso nas trilhas de aprendizado
- Acompanhamento de módulos completados
- Indicadores de progresso por trilha

### Trilhas de Aprendizado
- Interface estilo YouTube para navegação
- Módulos organizados por trilha
- Sistema de progresso por usuário

### Conquistas (Gamificação)
- Sistema de conquistas baseado em progresso
- Desbloqueio automático de conquistas
- Visualização de conquistas desbloqueadas e bloqueadas

### Dicionário de Termos
- Busca e filtro de termos técnicos
- Categorização por área (Frontend, Backend, DevOps, etc.)
- Exemplos práticos para cada termo

### Perfil
- Alteração de email
- Alteração de senha
- Informações da conta

## 🛠️ Instalação

1. Instale as dependências:
```bash
npm install
```

2. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

3. Acesse `http://localhost:5173` no navegador

## 📦 Build para Produção

```bash
npm run build
```

Os arquivos serão gerados na pasta `dist/`.

## 🗄️ Banco de Dados

O banco de dados SQLite roda completamente no navegador usando SQL.js. Os dados são armazenados no `localStorage` do navegador.

### Estrutura do Banco

- **users** - Usuários da aplicação
- **terms** - Termos do dicionário técnico
- **learning_paths** - Trilhas de aprendizado
- **path_modules** - Módulos/lições das trilhas
- **user_progress** - Progresso do usuário nas trilhas
- **achievements** - Conquistas desbloqueadas

## 📁 Estrutura do Projeto

```
src/
├── components/       # Componentes reutilizáveis
│   ├── Header.tsx    # Cabeçalho com navegação
│   └── ProtectedRoute.tsx  # Proteção de rotas
├── contexts/         # Contextos React
│   └── AuthContext.tsx     # Contexto de autenticação
├── db/              # Banco de dados
│   └── database.ts  # Configuração e funções do SQLite
├── pages/           # Páginas da aplicação
│   ├── Login.tsx
│   ├── Roadmap.tsx
│   ├── Trilhas.tsx
│   ├── Conquistas.tsx
│   ├── Dicionario.tsx
│   └── Perfil.tsx
├── services/        # Serviços
│   └── auth.ts      # Serviços de autenticação
├── App.tsx          # Componente principal
└── main.tsx         # Entry point
```

## 🔐 Segurança

- Senhas são hasheadas usando bcryptjs antes de serem armazenadas
- Autenticação baseada em sessão (localStorage)
- Rotas protegidas requerem autenticação

## 📝 Notas

- Esta é uma aplicação serverless que roda completamente no frontend
- Os dados são armazenados localmente no navegador
- Para produção, considere implementar um backend para persistência de dados entre dispositivos

## 👤 Autor

Killian D.B.

## 📄 Licença

Este projeto é um recurso interno de equipe. Use conforme orientações internas da sua organização.
