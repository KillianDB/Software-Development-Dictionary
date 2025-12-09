import initSqlJs, { Database } from 'sql.js';

let db: Database | null = null;
let isInitialized = false;

export async function initDatabase(): Promise<Database> {
  if (isInitialized && db) {
    return db;
  }

  const SQL = await initSqlJs({
    locateFile: (file) => `https://sql.js.org/dist/${file}`
  });

  // Carregar banco existente do localStorage ou criar novo
  const savedDb = localStorage.getItem('app_database');
  
  if (savedDb) {
    const uint8Array = new Uint8Array(JSON.parse(savedDb));
    db = new SQL.Database(uint8Array);
  } else {
    db = new SQL.Database();
    createTables(db);
  }

  isInitialized = true;
  return db;
}

function createTables(database: Database) {
  // Tabela de usuários
  database.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabela de termos do dicionário
  database.run(`
    CREATE TABLE IF NOT EXISTS terms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      example TEXT,
      category TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabela de trilhas de aprendizado
  database.run(`
    CREATE TABLE IF NOT EXISTS learning_paths (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      thumbnail_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabela de módulos/lições das trilhas
  database.run(`
    CREATE TABLE IF NOT EXISTS path_modules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      path_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      order_index INTEGER NOT NULL,
      video_url TEXT,
      content TEXT,
      FOREIGN KEY (path_id) REFERENCES learning_paths(id) ON DELETE CASCADE
    )
  `);

  // Tabela de progresso do usuário
  database.run(`
    CREATE TABLE IF NOT EXISTS user_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      path_id INTEGER,
      module_id INTEGER,
      completed BOOLEAN DEFAULT 0,
      completed_at DATETIME,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (path_id) REFERENCES learning_paths(id) ON DELETE CASCADE,
      FOREIGN KEY (module_id) REFERENCES path_modules(id) ON DELETE CASCADE
    )
  `);

  // Tabela de conquistas
  database.run(`
    CREATE TABLE IF NOT EXISTS achievements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      achievement_type TEXT NOT NULL,
      achievement_name TEXT NOT NULL,
      unlocked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Tabela de posts/perguntas da comunidade
  database.run(`
    CREATE TABLE IF NOT EXISTS community_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Tabela de respostas aos posts
  database.run(`
    CREATE TABLE IF NOT EXISTS community_replies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME,
      FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Inserir termos iniciais
  insertInitialTerms(database);
  
  // Inserir trilhas iniciais
  insertInitialPaths(database);
}

function insertInitialTerms(database: Database) {
  // Verificar se já existem termos
  const checkResult = database.exec('SELECT COUNT(*) as count FROM terms');
  if (checkResult.length > 0 && checkResult[0].values[0][0] > 0) {
    return; // Já existem termos, não inserir novamente
  }

  const terms = [
    { title: "API", description: "Interface de Programação de Aplicações (Application Programming Interface). Conjunto de rotinas e padrões que facilitam a comunicação e troca de informações entre sistemas.", example: "Quando um app de previsão do tempo usa dados de um serviço meteorológico, está consumindo uma API.", category: "backend" },
    { title: "Framework", description: "Estrutura de desenvolvimento que fornece uma base para a criação de aplicações, com bibliotecas e ferramentas padronizadas.", example: "React, Angular e Vue.js são frameworks frontend; Django e Spring são frameworks backend.", category: "frontend" },
    { title: "Git", description: "Sistema de controle de versão distribuído que permite rastrear mudanças no código-fonte durante o desenvolvimento de software.", example: "Comandos como git commit, git push e git pull são usados diariamente por desenvolvedores.", category: "devops" },
    { title: "CI/CD", description: "Integração Contínua e Entrega Contínua (Continuous Integration/Continuous Delivery). Prática de automatizar a integração e entrega de código.", example: "Quando um desenvolvedor faz push para o repositório, testes são executados automaticamente e, se passarem, o código é implantado.", category: "devops" },
    { title: "SQL", description: "Structured Query Language. Linguagem padrão para gerenciar e manipular bancos de dados relacionais.", example: "SELECT * FROM usuarios WHERE idade > 18; é um exemplo de consulta SQL.", category: "database" },
    { title: "Responsive Design", description: "Abordagem de design web que faz com que sites se adaptem a diferentes tamanhos de tela e dispositivos.", example: "Um site que se ajusta automaticamente para visualização em celular, tablet e desktop.", category: "frontend" },
    { title: "MVC", description: "Padrão de arquitetura de software que separa a aplicação em três componentes: Model, View e Controller.", example: "No padrão MVC, o Model gerencia os dados, a View exibe a interface e o Controller processa as entradas do usuário.", category: "backend" },
    { title: "Container", description: "Tecnologia de virtualização que permite empacotar uma aplicação com todas as suas dependências.", example: "Docker é a plataforma de containers mais popular atualmente.", category: "devops" },
    { title: "REST", description: "Estilo arquitetural para desenvolvimento de APIs web, baseado em princípios como stateless e uso de métodos HTTP.", example: "Uma API RESTful usa GET para recuperar dados, POST para criar, PUT para atualizar e DELETE para remover.", category: "backend" },
    { title: "Agile", description: "Metodologia de desenvolvimento de software baseada em iterações curtas (sprints) e entrega incremental de valor.", example: "Scrum e Kanban são frameworks ágeis populares.", category: "general" },
  ];

  const stmt = database.prepare(`
    INSERT INTO terms (title, description, example, category)
    VALUES (?, ?, ?, ?)
  `);

  terms.forEach(term => {
    stmt.bind([term.title, term.description, term.example, term.category]);
    stmt.step();
    stmt.reset();
  });

  stmt.free();
}

function insertInitialPaths(database: Database) {
  // Verificar se já existem trilhas
  const checkResult = database.exec('SELECT COUNT(*) as count FROM learning_paths');
  if (checkResult.length > 0 && checkResult[0].values[0][0] > 0) {
    return; // Já existem trilhas, não inserir novamente
  }

  const paths = [
    {
      title: "Fundamentos de Frontend",
      description: "Aprenda HTML, CSS e JavaScript do zero",
      modules: [
        { title: "Introdução ao HTML", description: "Estrutura básica de páginas web", order: 1 },
        { title: "CSS Básico", description: "Estilização e layout", order: 2 },
        { title: "JavaScript Essencial", description: "Variáveis, funções e manipulação do DOM", order: 3 },
      ]
    },
    {
      title: "React do Zero ao Avançado",
      description: "Domine React e TypeScript",
      modules: [
        { title: "Componentes e Props", description: "Fundamentos do React", order: 1 },
        { title: "Hooks e Estado", description: "useState, useEffect e mais", order: 2 },
        { title: "Roteamento", description: "React Router", order: 3 },
      ]
    },
  ];

  paths.forEach(path => {
    const pathStmt = database.prepare(`
      INSERT INTO learning_paths (title, description)
      VALUES (?, ?)
    `);
    pathStmt.bind([path.title, path.description]);
    pathStmt.step();
    pathStmt.free();

    const pathIdResult = database.exec("SELECT last_insert_rowid() as id");
    const pathId = pathIdResult[0]?.values[0]?.[0] as number;

    const moduleStmt = database.prepare(`
      INSERT INTO path_modules (path_id, title, description, order_index)
      VALUES (?, ?, ?, ?)
    `);

    path.modules.forEach(module => {
      moduleStmt.bind([pathId, module.title, module.description, module.order]);
      moduleStmt.step();
      moduleStmt.reset();
    });

    moduleStmt.free();
  });
}

export function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Array.from(data);
    localStorage.setItem('app_database', JSON.stringify(buffer));
  }
}

export function getDatabase(): Database | null {
  return db;
}

// Função auxiliar para executar queries SELECT
export function queryDatabase<T = any>(sql: string, params: any[] = []): T[] {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare(sql);
  if (params.length > 0) {
    stmt.bind(params);
  }
  
  const results: T[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject() as T;
    results.push(row);
  }
  
  stmt.free();
  return results;
}

// Função auxiliar para executar queries que retornam um único valor
export function querySingle<T = any>(sql: string, params: any[] = []): T | null {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare(sql);
  if (params.length > 0) {
    stmt.bind(params);
  }
  
  const hasRow = stmt.step();
  const result = hasRow ? (stmt.getAsObject() as T) : null;
  stmt.free();
  return result;
}

// Função auxiliar para executar queries que retornam contagem
export function queryCount(sql: string, params: any[] = []): number {
  if (!db) {
    throw new Error('Database not initialized');
  }
  
  const stmt = db.prepare(sql);
  if (params.length > 0) {
    stmt.bind(params);
  }
  
  const hasRow = stmt.step();
  const result = hasRow ? (stmt.getAsObject() as { count: number }) : null;
  stmt.free();
  return result?.count || 0;
}

