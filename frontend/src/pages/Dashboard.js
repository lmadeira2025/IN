import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Dashboard() {
  const navigate = useNavigate();
  const [statistics, setStatistics] = useState({
    labels: [],
    abordagens: [],
    notificacoes: []
  });
  const [loading, setLoading] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginDestination, setLoginDestination] = useState('consultar'); // 'consultar' ou 'configuracoes'
  const [credentials, setCredentials] = useState({ login: '', senha: '' });

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      const response = await axios.get(`${API}/statistics/monthly`);
      setStatistics(response.data);
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConsultarClick = () => {
    setLoginDestination('consultar');
    setShowLoginModal(true);
    setCredentials({ login: '', senha: '' });
  };

  const handleConfiguracoesClick = () => {
    setLoginDestination('configuracoes');
    setShowLoginModal(true);
    setCredentials({ login: '', senha: '' });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    
    if (credentials.login === '96111437' && credentials.senha === '@Delareis1') {
      setShowLoginModal(false);
      navigate(loginDestination === 'configuracoes' ? '/configuracoes' : '/consultar');
    } else {
      toast.error('Credenciais inválidas. Tente novamente.');
    }
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: '#e0e6ed',
          font: {
            family: 'Space Grotesk',
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(15, 20, 25, 0.9)',
        titleColor: '#00d9ff',
        bodyColor: '#e0e6ed',
        borderColor: '#00d9ff',
        borderWidth: 1,
        padding: 12,
        displayColors: true,
        callbacks: {
          label: function(context) {
            return `${context.dataset.label}: ${context.parsed.y}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(0, 217, 255, 0.1)',
          borderColor: 'rgba(0, 217, 255, 0.2)'
        },
        ticks: {
          color: '#8b92a3',
          font: {
            size: 11
          }
        }
      },
      y: {
        grid: {
          color: 'rgba(0, 217, 255, 0.1)',
          borderColor: 'rgba(0, 217, 255, 0.2)'
        },
        ticks: {
          color: '#8b92a3',
          font: {
            size: 11
          }
        },
        beginAtZero: true
      }
    }
  };

  const abordagensData = {
    labels: statistics.labels,
    datasets: [
      {
        label: 'Abordagens',
        data: statistics.abordagens,
        borderColor: '#00d9ff',
        backgroundColor: 'rgba(0, 217, 255, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#00d9ff',
        pointBorderColor: '#0f1419',
        pointBorderWidth: 2
      }
    ]
  };

  const notificacoesData = {
    labels: statistics.labels,
    datasets: [
      {
        label: 'Notificações',
        data: statistics.notificacoes,
        borderColor: '#00ffcc',
        backgroundColor: 'rgba(0, 255, 204, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#00ffcc',
        pointBorderColor: '#0f1419',
        pointBorderWidth: 2
      }
    ]
  };

  return (
    <div className="dashboard-container" data-testid="dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title" data-testid="dashboard-title">Controle de Inspeção Naval</h1>
        <p className="dashboard-subtitle">Sistema de Controle de Inspeções Navais</p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#8b92a3' }}>
          <p>Carregando estatísticas...</p>
        </div>
      ) : (
        <div className="charts-container">
          <div className="chart-card" data-testid="chart-abordagens">
            <h3 className="chart-title">
              <span>📊</span> Abordagens Mensais
            </h3>
            <Line data={abordagensData} options={chartOptions} />
          </div>

          <div className="chart-card" data-testid="chart-notificacoes">
            <h3 className="chart-title">
              <span>📋</span> Notificações Mensais
            </h3>
            <Line data={notificacoesData} options={chartOptions} />
          </div>
        </div>
      )}

      <div className="action-buttons">
        <button
          className="action-btn"
          onClick={() => navigate('/inserir')}
          data-testid="btn-inserir-dados"
        >
          <span>➕</span>
          Inserir Dados
        </button>
        <button
          className="action-btn"
          onClick={handleConsultarClick}
          data-testid="btn-consultar-lancamentos"
        >
          <span>🔍</span>
          Consultar Lançamentos
        </button>
        <button
          className="action-btn"
          onClick={() => navigate('/relatorios')}
          data-testid="btn-relatorios"
        >
          <span>📄</span>
          Relatórios
        </button>
        <button
          className="action-btn"
          onClick={() => navigate('/relatorio-mensal-especifico')}
          data-testid="btn-relatorio-mensal-especifico"
        >
          <span>📊</span>
          Relatório Mensal Específico
        </button>
      </div>

      {/* Settings Button - Bottom Left */}
      <button
        className="settings-btn"
        onClick={handleConfiguracoesClick}
        title="Configurações"
        data-testid="btn-configuracoes"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M12 1v6m0 6v6m0-12a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v0m-4 0a2 2 0 0 0-2-2h0a2 2 0 0 0-2 2v0m16 6h-6m-6 0H1m12 0a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h0m0-4a2 2 0 0 0-2 2v0a2 2 0 0 0 2 2h0"></path>
        </svg>
      </button>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="modal-overlay" onClick={() => setShowLoginModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Autenticação Requerida</h2>
            <p className="modal-subtitle">Insira suas credenciais para acessar a Consulta de Lançamentos</p>
            
            <form onSubmit={handleLogin} className="login-form">
              <div className="form-group">
                <label className="form-label">Login</label>
                <input
                  type="text"
                  className="form-input"
                  value={credentials.login}
                  onChange={(e) => setCredentials(prev => ({ ...prev, login: e.target.value }))}
                  placeholder="Digite o login"
                  autoFocus
                  data-testid="input-login"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Senha</label>
                <input
                  type="password"
                  className="form-input"
                  value={credentials.senha}
                  onChange={(e) => setCredentials(prev => ({ ...prev, senha: e.target.value }))}
                  placeholder="Digite a senha"
                  data-testid="input-senha"
                />
              </div>
              
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  onClick={() => setShowLoginModal(false)}
                  className="modal-btn-cancel"
                  data-testid="btn-cancelar"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="modal-btn-submit"
                  data-testid="btn-entrar"
                >
                  Entrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}