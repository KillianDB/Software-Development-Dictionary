import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDatabase, queryDatabase, queryCount } from '../db/database';
import { useAuth } from '../contexts/AuthContext';
import { GraduationCap, CheckCircle, Circle } from 'lucide-react';
import './Roadmap.css';

interface LearningPath {
  id: number;
  title: string;
  description: string;
  progress: number;
  totalModules: number;
  completedModules: number;
}

export default function Roadmap() {
  const { user } = useAuth();
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRoadmap();
  }, [user]);

  async function loadRoadmap() {
    const db = getDatabase();
    if (!db || !user) return;

    try {
      // Buscar todas as trilhas
      const paths = queryDatabase<{ id: number; title: string; description: string }>(`
        SELECT id, title, description 
        FROM learning_paths
        ORDER BY created_at DESC
      `);

      const pathsData: LearningPath[] = [];

      for (const path of paths) {
        const pathId = path.id;
        
        // Contar módulos totais
        const totalModules = queryCount(`
          SELECT COUNT(*) as count
          FROM path_modules
          WHERE path_id = ?
        `, [pathId]);

        // Contar módulos completados
        const completedModules = queryCount(`
          SELECT COUNT(DISTINCT module_id) as count
          FROM user_progress
          WHERE user_id = ? AND path_id = ? AND completed = 1
        `, [user.id, pathId]);

        const progress = totalModules > 0 ? (completedModules / totalModules) * 100 : 0;

        pathsData.push({
          id: pathId,
          title: path.title,
          description: path.description,
          progress,
          totalModules,
          completedModules,
        });
      }

      setPaths(pathsData);
    } catch (error) {
      console.error('Erro ao carregar roadmap:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="roadmap-container">
        <div className="loading">Carregando roadmap...</div>
      </div>
    );
  }

  return (
    <div className="roadmap-container">
      <div className="roadmap-header">
        <h1>Meu Roadmap de Estudo</h1>
        <p>Continue sua jornada de aprendizado</p>
      </div>

      {paths.length === 0 ? (
        <div className="empty-state">
          <GraduationCap size={64} />
          <h2>Nenhuma trilha disponível</h2>
          <p>As trilhas de aprendizado aparecerão aqui</p>
          <Link to="/trilhas" className="cta-button">
            Explorar Trilhas
          </Link>
        </div>
      ) : (
        <div className="paths-grid">
          {paths.map((path) => (
            <Link
              key={path.id}
              to={`/trilhas/${path.id}`}
              className="path-card"
            >
              <div className="path-header">
                <GraduationCap size={32} />
                <h3>{path.title}</h3>
              </div>
              <p className="path-description">{path.description}</p>
              
              <div className="path-progress">
                <div className="progress-info">
                  <span>
                    {path.completedModules} de {path.totalModules} módulos
                  </span>
                  <span className="progress-percentage">
                    {Math.round(path.progress)}%
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${path.progress}%` }}
                  />
                </div>
              </div>

              <div className="path-status">
                {path.progress === 100 ? (
                  <span className="status-complete">
                    <CheckCircle size={16} />
                    Concluída
                  </span>
                ) : (
                  <span className="status-in-progress">
                    <Circle size={16} />
                    Em progresso
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

