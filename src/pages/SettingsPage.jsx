import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import './SettingsPage.css';

export default function SettingsPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Configurações</h1>
      </div>

      <div className="card">
        <div className="card-title">Conta</div>
        <div className="settings-item">
          <span className="settings-icon">📧</span>
          <div className="settings-info">
            <span className="settings-label">E-mail</span>
            <span className="settings-value">{user?.email}</span>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Sobre</div>
        <div className="settings-item">
          <span className="settings-icon">💜</span>
          <div className="settings-info">
            <span className="settings-label">MoodLog</span>
            <span className="settings-value">v1.0.0</span>
          </div>
        </div>
        <div className="settings-item">
          <span className="settings-icon">📱</span>
          <div className="settings-info">
            <span className="settings-label">Diário de humor e hábitos</span>
            <span className="settings-value">Feito com 💜</span>
          </div>
        </div>
      </div>

      <button className="btn btn-outline btn-full logout-btn" onClick={handleSignOut}>
        Sair da conta
      </button>
    </div>
  );
}
