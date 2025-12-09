import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getDatabase, queryDatabase, saveDatabase, querySingle } from '../db/database';
import { MessageCircle, Plus, Send, User, Clock } from 'lucide-react';
import './Comunidade.css';

interface Post {
  id: number;
  user_id: number;
  title: string;
  content: string;
  created_at: string;
  author_email: string;
  reply_count: number | string;
}

interface Reply {
  id: number;
  post_id: number;
  user_id: number;
  content: string;
  created_at: string;
  author_email: string;
}

export default function Comunidade() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewPostForm, setShowNewPostForm] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newReplyContent, setNewReplyContent] = useState('');

  useEffect(() => {
    loadPosts();
  }, []);

  useEffect(() => {
    if (selectedPost) {
      loadReplies(selectedPost.id);
    }
  }, [selectedPost]);

  async function loadPosts() {
    const db = getDatabase();
    if (!db) return;

    try {
      const postsData = queryDatabase<{
        id: number;
        user_id: number;
        title: string;
        content: string;
        created_at: string;
        author_email: string;
        reply_count: number | string;
      }>(`
        SELECT 
          cp.id,
          cp.user_id,
          cp.title,
          cp.content,
          cp.created_at,
          u.email as author_email,
          COUNT(cr.id) as reply_count
        FROM community_posts cp
        JOIN users u ON cp.user_id = u.id
        LEFT JOIN community_replies cr ON cp.id = cr.post_id
        GROUP BY cp.id, cp.user_id, cp.title, cp.content, cp.created_at, u.email
        ORDER BY cp.created_at DESC
      `);

      setPosts(postsData);
    } catch (error) {
      console.error('Erro ao carregar posts:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadReplies(postId: number) {
    const db = getDatabase();
    if (!db) return;

    try {
      const repliesData = queryDatabase<{
        id: number;
        post_id: number;
        user_id: number;
        content: string;
        created_at: string;
        author_email: string;
      }>(`
        SELECT 
          cr.id,
          cr.post_id,
          cr.user_id,
          cr.content,
          cr.created_at,
          u.email as author_email
        FROM community_replies cr
        JOIN users u ON cr.user_id = u.id
        WHERE cr.post_id = ?
        ORDER BY cr.created_at ASC
      `, [postId]);

      setReplies(repliesData);
    } catch (error) {
      console.error('Erro ao carregar respostas:', error);
    }
  }

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !newPostTitle.trim() || !newPostContent.trim()) return;

    const db = getDatabase();
    if (!db) return;

    try {
      const stmt = db.prepare(`
        INSERT INTO community_posts (user_id, title, content)
        VALUES (?, ?, ?)
      `);
      stmt.bind([user.id, newPostTitle, newPostContent]);
      stmt.step();
      stmt.free();

      saveDatabase();
      setNewPostTitle('');
      setNewPostContent('');
      setShowNewPostForm(false);
      loadPosts();
    } catch (error) {
      console.error('Erro ao criar post:', error);
      alert('Erro ao criar post. Tente novamente.');
    }
  }

  async function handleCreateReply(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !selectedPost || !newReplyContent.trim()) return;

    const db = getDatabase();
    if (!db) return;

    try {
      const stmt = db.prepare(`
        INSERT INTO community_replies (post_id, user_id, content)
        VALUES (?, ?, ?)
      `);
      stmt.bind([selectedPost.id, user.id, newReplyContent]);
      stmt.step();
      stmt.free();

      saveDatabase();
      setNewReplyContent('');
      loadReplies(selectedPost.id);
      loadPosts(); // Atualizar contagem de respostas
    } catch (error) {
      console.error('Erro ao criar resposta:', error);
      alert('Erro ao criar resposta. Tente novamente.');
    }
  }

  function formatDate(dateString: string) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  if (loading) {
    return (
      <div className="comunidade-container">
        <div className="loading">Carregando comunidade...</div>
      </div>
    );
  }

  if (selectedPost) {
    return (
      <div className="comunidade-container">
        <button
          onClick={() => {
            setSelectedPost(null);
            setReplies([]);
          }}
          className="back-button"
        >
          ← Voltar para a lista
        </button>

        <div className="post-detail">
          <div className="post-header">
            <h2>{selectedPost.title}</h2>
            <div className="post-meta">
              <span className="author">
                <User size={16} />
                {selectedPost.author_email}
              </span>
              <span className="date">
                <Clock size={16} />
                {formatDate(selectedPost.created_at)}
              </span>
            </div>
          </div>
          <div className="post-content">{selectedPost.content}</div>

          <div className="replies-section">
            <h3>
              <MessageCircle size={20} />
              Respostas ({replies.length})
            </h3>

            <div className="replies-list">
              {replies.length === 0 ? (
                <p className="no-replies">Nenhuma resposta ainda. Seja o primeiro a responder!</p>
              ) : (
                replies.map((reply) => (
                  <div key={reply.id} className="reply-card">
                    <div className="reply-header">
                      <span className="author">
                        <User size={14} />
                        {reply.author_email}
                      </span>
                      <span className="date">
                        <Clock size={14} />
                        {formatDate(reply.created_at)}
                      </span>
                    </div>
                    <div className="reply-content">{reply.content}</div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleCreateReply} className="reply-form">
              <textarea
                value={newReplyContent}
                onChange={(e) => setNewReplyContent(e.target.value)}
                placeholder="Escreva sua resposta..."
                rows={4}
                required
                className="reply-input"
              />
              <button type="submit" className="submit-reply-button">
                <Send size={18} />
                Enviar Resposta
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="comunidade-container">
      <div className="comunidade-header">
        <div>
          <h1>Comunidade</h1>
          <p>Tire suas dúvidas e ajude outros desenvolvedores</p>
        </div>
        <button
          onClick={() => setShowNewPostForm(!showNewPostForm)}
          className="new-post-button"
        >
          <Plus size={20} />
          Nova Pergunta
        </button>
      </div>

      {showNewPostForm && (
        <form onSubmit={handleCreatePost} className="new-post-form">
          <input
            type="text"
            value={newPostTitle}
            onChange={(e) => setNewPostTitle(e.target.value)}
            placeholder="Título da sua pergunta..."
            required
            className="post-title-input"
          />
          <textarea
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            placeholder="Descreva sua dúvida em detalhes..."
            rows={6}
            required
            className="post-content-input"
          />
          <div className="form-actions">
            <button type="button" onClick={() => {
              setShowNewPostForm(false);
              setNewPostTitle('');
              setNewPostContent('');
            }} className="cancel-button">
              Cancelar
            </button>
            <button type="submit" className="submit-button">
              <Send size={18} />
              Publicar Pergunta
            </button>
          </div>
        </form>
      )}

      {posts.length === 0 ? (
        <div className="empty-state">
          <MessageCircle size={64} />
          <h2>Nenhuma pergunta ainda</h2>
          <p>Seja o primeiro a fazer uma pergunta!</p>
        </div>
      ) : (
        <div className="posts-list">
          {posts.map((post) => (
            <div
              key={post.id}
              className="post-card"
              onClick={() => setSelectedPost(post)}
            >
              <div className="post-card-header">
                <h3>{post.title}</h3>
                <span className="reply-count">
                  <MessageCircle size={16} />
                  {typeof post.reply_count === 'string' ? parseInt(post.reply_count) : post.reply_count}
                </span>
              </div>
              <p className="post-preview">
                {post.content.length > 150
                  ? `${post.content.substring(0, 150)}...`
                  : post.content}
              </p>
              <div className="post-card-footer">
                <span className="author">
                  <User size={14} />
                  {post.author_email}
                </span>
                <span className="date">
                  <Clock size={14} />
                  {formatDate(post.created_at)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

