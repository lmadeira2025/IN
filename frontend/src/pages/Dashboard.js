import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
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
        <h1 className="dashboard-title" data-testid="dashboard-title">Projeto-IN</h1>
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
          onClick={() => navigate('/consultar')}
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
      </div>
    </div>
  );
}