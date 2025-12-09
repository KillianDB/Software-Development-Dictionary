import { useEffect, useState } from 'react';
import { getDatabase, queryDatabase, querySingle, saveDatabase } from '../db/database';
import { useAuth } from '../contexts/AuthContext';
import { Trophy, Lock, CheckCircle } from 'lucide-react';
import './Conquistas.css';

interface Achievement {
  id: number;
  type: string;
  name: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: string;
}

const ACHIEVEMENTS = [
  {
    type: 'first_steps',
    name: 'Primeiros Passos',
    description: 'Complete seu primeiro módulo',
  },
  {
    type: 'dedicated',
    name: 'Dedicado',
    description: 'Complete 5 módulos',
  },
  {
    type: 'expert',
    name: 'Expert',
    description: 'Complete 10 módulos',
  },
  {
    type: 'master',
    name: 'Mestre',
    description: 'Complete uma trilha inteira',
  },
  {
    type: 'scholar',
    name: 'Estudioso',
    description: 'Complete 3 trilhas',
  },
  {
    type: 'dictionary',
    name: 'Linguista',
    description: 'Consulte 20 termos no dicionário',
  },
];

export default function Conquistas() {
  const { user } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadAchievements();
    }
  }, [user]);

  async function loadAchievements() {
    const db = getDatabase();
    if (!db || !user) return;

    try {
      // Buscar conquistas desbloqueadas
      const unlocked = queryDatabase<{
        achievement_type: string;
        achievement_name: string;
        unlocked_at: string;
      }>(`
        SELECT achievement_type, achievement_name, unlocked_at
        FROM achievements
        WHERE user_id = ?
      `, [user.id]);

      const unlockedMap = new Map<string, { name: string; unlockedAt: string }>();
      for (const row of unlocked) {
        unlockedMap.set(row.achievement_type, {
          name: row.achievement_name,
          unlockedAt: row.unlocked_at,
        });
      }

      // Calcular estatísticas do usuário
      const stats = querySingle<{
        completed_modules: number;
        completed_paths: number;
      }>(`
        SELECT 
          COUNT(DISTINCT CASE WHEN up.completed = 1 THEN up.module_id END) as completed_modules,
          COUNT(DISTINCT CASE WHEN up.completed = 1 THEN up.path_id END) as completed_paths
        FROM user_progress up
        WHERE up.user_id = ?
      `, [user.id]) || { completed_modules: 0, completed_paths: 0 };

      const completedModules = stats.completed_modules;
      const completedPaths = stats.completed_paths;

      // Verificar conquistas baseadas em estatísticas
      const achievementsData: Achievement[] = ACHIEVEMENTS.map((ach) => {
        const unlocked = unlockedMap.has(ach.type);
        const unlockedData = unlocked ? unlockedMap.get(ach.type)! : null;

        // Verificar se deve desbloquear automaticamente
        let shouldUnlock = false;
        if (!unlocked) {
          switch (ach.type) {
            case 'first_steps':
              shouldUnlock = completedModules >= 1;
              break;
            case 'dedicated':
              shouldUnlock = completedModules >= 5;
              break;
            case 'expert':
              shouldUnlock = completedModules >= 10;
              break;
            case 'master':
              shouldUnlock = completedPaths >= 1;
              break;
            case 'scholar':
              shouldUnlock = completedPaths >= 3;
              break;
          }
        }

        if (shouldUnlock && !unlocked) {
          // Desbloquear conquista
          const stmt = db.prepare(`
            INSERT INTO achievements (user_id, achievement_type, achievement_name)
            VALUES (?, ?, ?)
          `);
          stmt.bind([user.id, ach.type, ach.name]);
          stmt.step();
          stmt.free();
          
          // Salvar banco após desbloquear
          saveDatabase();
          
          const now = new Date().toISOString();
          return {
            id: 0,
            type: ach.type,
            name: ach.name,
            description: ach.description,
            unlocked: true,
            unlockedAt: now,
          };
        }

        return {
          id: 0,
          type: ach.type,
          name: ach.name,
          description: ach.description,
          unlocked: !!unlocked,
          unlockedAt: unlockedData?.unlockedAt,
        };
      });

      setAchievements(achievementsData);
    } catch (error) {
      console.error('Erro ao carregar conquistas:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="conquistas-container">
        <div className="loading">Carregando conquistas...</div>
      </div>
    );
  }

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalCount = achievements.length;

  return (
    <div className="conquistas-container">
      <div className="conquistas-header">
        <h1>Conquistas</h1>
        <p>
          {unlockedCount} de {totalCount} conquistas desbloqueadas
        </p>
        <div className="progress-bar-large">
          <div
            className="progress-fill-large"
            style={{ width: `${(unlockedCount / totalCount) * 100}%` }}
          />
        </div>
      </div>

      <div className="achievements-grid">
        {achievements.map((achievement, index) => (
          <div
            key={achievement.type}
            className={`achievement-card ${achievement.unlocked ? 'unlocked' : 'locked'}`}
          >
            <div className="achievement-icon">
              {achievement.unlocked ? (
                <Trophy size={48} />
              ) : (
                <Lock size={48} />
              )}
            </div>
            <h3>{achievement.name}</h3>
            <p>{achievement.description}</p>
            {achievement.unlocked && achievement.unlockedAt && (
              <span className="unlocked-date">
                Desbloqueado em{' '}
                {new Date(achievement.unlockedAt).toLocaleDateString('pt-BR')}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

