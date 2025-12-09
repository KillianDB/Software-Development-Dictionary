import { useEffect, useState } from 'react';
import { getDatabase, queryDatabase } from '../db/database';
import './Dicionario.css';

interface Term {
  id: number;
  title: string;
  description: string;
  example: string;
  category: string;
}

const CATEGORIES = [
  { value: 'all', label: 'Todas' },
  { value: 'frontend', label: 'Frontend' },
  { value: 'backend', label: 'Backend' },
  { value: 'devops', label: 'DevOps' },
  { value: 'database', label: 'Banco de Dados' },
  { value: 'mobile', label: 'Mobile' },
  { value: 'general', label: 'Geral' },
];

export default function Dicionario() {
  const [terms, setTerms] = useState<Term[]>([]);
  const [filteredTerms, setFilteredTerms] = useState<Term[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTerms();
  }, []);

  useEffect(() => {
    filterTerms();
  }, [terms, searchQuery, selectedCategory]);

  async function loadTerms() {
    const db = getDatabase();
    if (!db) return;

    try {
      const terms = queryDatabase<{
        id: number;
        title: string;
        description: string;
        example: string;
        category: string;
      }>(`
        SELECT id, title, description, example, category
        FROM terms
        ORDER BY title ASC
      `);

      const termsData: Term[] = terms.map((term) => ({
        id: term.id,
        title: term.title,
        description: term.description,
        example: term.example,
        category: term.category,
      }));

      setTerms(termsData);
    } catch (error) {
      console.error('Erro ao carregar termos:', error);
    } finally {
      setLoading(false);
    }
  }

  function filterTerms() {
    let filtered = [...terms];

    // Filtrar por categoria
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((term) => term.category === selectedCategory);
    }

    // Filtrar por busca
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (term) =>
          term.title.toLowerCase().includes(query) ||
          term.description.toLowerCase().includes(query) ||
          term.example.toLowerCase().includes(query)
      );
    }

    setFilteredTerms(filtered);
  }

  function getCategoryName(category: string) {
    const cat = CATEGORIES.find((c) => c.value === category);
    return cat?.label || category;
  }

  if (loading) {
    return (
      <div className="dicionario-container">
        <div className="loading">Carregando dicionário...</div>
      </div>
    );
  }

  return (
    <div className="dicionario-container">
      <div className="dicionario-header">
        <h1>Dicionário de Termos</h1>
        <p>Explore termos técnicos de desenvolvimento</p>
      </div>

      <div className="search-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Buscar termos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="clear-button"
              aria-label="Limpar busca"
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div className="filters-section">
        <div className="filter-title">Filtrar por área:</div>
        <div className="filter-buttons">
          {CATEGORIES.map((category) => (
            <button
              key={category.value}
              onClick={() => setSelectedCategory(category.value)}
              className={`filter-button ${
                selectedCategory === category.value ? 'active' : ''
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {filteredTerms.length === 0 ? (
        <div className="no-results">
          <h3>Nenhum termo encontrado</h3>
          <p>Tente alterar os filtros ou a busca</p>
        </div>
      ) : (
        <div className="terms-grid">
          {filteredTerms.map((term) => (
            <div key={term.id} className="term-card">
              <div className="term-category">{getCategoryName(term.category)}</div>
              <h3 className="term-title">{term.title}</h3>
              <p className="term-description">{term.description}</p>
              {term.example && (
                <div className="term-example">
                  <strong>Exemplo:</strong> {term.example}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

