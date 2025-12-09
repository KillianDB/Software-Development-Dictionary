import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDatabase, queryDatabase } from '../db/database';
import { Play, Clock } from 'lucide-react';
import './Trilhas.css';

interface LearningPath {
  id: number;
  title: string;
  description: string;
  thumbnail_url?: string;
  moduleCount: number;
}

export default function Trilhas() {
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPaths();
  }, []);

  async function loadPaths() {
    const db = getDatabase();
    if (!db) return;

    try {
      const paths = queryDatabase<{
        id: number;
        title: string;
        description: string;
        thumbnail_url: string | null;
        module_count: number;
      }>(`
        SELECT 
          lp.id,
          lp.title,
          lp.description,
          lp.thumbnail_url,
          COUNT(pm.id) as module_count
        FROM learning_paths lp
        LEFT JOIN path_modules pm ON lp.id = pm.path_id
        GROUP BY lp.id, lp.title, lp.description, lp.thumbnail_url
        ORDER BY lp.created_at DESC
      `);

      const pathsData: LearningPath[] = paths.map((path) => ({
        id: path.id,
        title: path.title,
        description: path.description,
        thumbnail_url: path.thumbnail_url || undefined,
        moduleCount: path.module_count,
      }));

      setPaths(pathsData);
    } catch (error) {
      console.error('Erro ao carregar trilhas:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="trilhas-container">
        <div className="loading">Carregando trilhas...</div>
      </div>
    );
  }

  return (
    <div className="trilhas-container">
      <div className="trilhas-header">
        <h1>Trilhas de Aprendizado</h1>
        <p>Explore nossos cursos e trilhas de conhecimento</p>
      </div>

      <div className="trilhas-grid">
        {paths.map((path) => (
          <Link
            key={path.id}
            to={`/trilhas/${path.id}`}
            className="trilha-card"
          >
            <div className="trilha-thumbnail">
              {path.thumbnail_url ? (
                <img src={path.thumbnail_url} alt={path.title} />
              ) : (
                <div className="thumbnail-placeholder">
                  <Play size={48} />
                </div>
              )}
              <div className="play-overlay">
                <Play size={32} fill="white" />
              </div>
            </div>
            
            <div className="trilha-content">
              <h3>{path.title}</h3>
              <p>{path.description}</p>
              
              <div className="trilha-meta">
                <span className="module-count">
                  <Clock size={16} />
                  {path.moduleCount} módulos
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {paths.length === 0 && (
        <div className="empty-state">
          <p>Nenhuma trilha disponível no momento.</p>
        </div>
      )}
    </div>
  );
}

