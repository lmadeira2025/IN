import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const METRICS = [
  { key: 'abordagens', label: 'Abordagens' },
  { key: 'notificacoes', label: 'Notificações' },
  { key: 'retirada_trafego', label: 'Retirada de Tráfego' },
  { key: 'apreensoes', label: 'Apreensões' },
  { key: 'etilometros', label: 'Etilômetros' },
  { key: 'alcoolemia', label: 'Alcoolemia' }
];

const SUBCAMPOS = ['ESR', 'MTA', 'PEC', 'TP', 'TC', 'OUT'];

export default function DetalhesLancamento() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [inspection, setInspection] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInspection();
  }, [id]);

  const fetchInspection = async () => {
    try {
      const response = await axios.get(`${API}/inspections/${id}`);
      setInspection(response.data);
    } catch (error) {
      console.error('Erro ao buscar inspeção:', error);
      toast.error('Erro ao carregar detalhes da inspeção');
      navigate('/consultar');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="insert-container">
        <div style={{ textAlign: 'center', padding: '3rem', color: '#8b92a3' }}>
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  if (!inspection) {
    return null;
  }

  return (
    <div className="insert-container" data-testid="detalhes-page">
      <button className="back-btn" onClick={() => navigate('/consultar')} data-testid="btn-voltar">
        ← Voltar à Consulta
      </button>

      <div className="insert-header">
        <h1 className="insert-title" data-testid="detalhes-title">Detalhes da Inspeção</h1>
      </div>

      <div className="form-container">
        {/* Informações Básicas */}
        <div className="form-section">
          <h3 className="section-title">📋 Informações Básicas</h3>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Data</label>
              <div className="detail-value">{inspection.data}</div>
            </div>
            <div className="form-group">
              <label className="form-label">Meio/Cais</label>
              <div className="detail-value">{inspection.meio_cais}</div>
            </div>
            <div className="form-group">
              <label className="form-label">Horímetro/Odômetro</label>
              <div className="detail-value">{inspection.horimetro || 'N/A'}</div>
            </div>
          </div>
        </div>

        {/* PINs */}
        <div className="form-section">
          <h3 className="section-title">📍 PINs Selecionados</h3>
          <div className="detail-value">
            {inspection.pins.map(pin => `ANG-${pin}`).join(', ')}
          </div>
        </div>

        {/* Militares */}
        <div className="form-section">
          <h3 className="section-title">👥 Militares Envolvidos</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {inspection.militares.filter(m => m).map((militar, idx) => (
              <div key={idx} className="detail-value">
                {idx + 1}. {militar}
              </div>
            ))}
          </div>
        </div>

        {/* Métricas */}
        <div className="form-section">
          <h3 className="section-title">📊 Métricas Operacionais</h3>
          {METRICS.map(metric => {
            const data = inspection[metric.key] || {};
            const total = SUBCAMPOS.reduce((sum, key) => sum + (data[key] || 0), 0);
            
            return (
              <div key={metric.key} style={{ marginBottom: '2rem' }}>
                <h4 style={{ color: '#00d9ff', marginBottom: '1rem', fontSize: '1rem' }}>
                  {metric.label}
                </h4>
                <table className="metrics-table">
                  <thead>
                    <tr>
                      <th>ESR</th>
                      <th>MTA</th>
                      <th>PEC</th>
                      <th>TP</th>
                      <th>TC</th>
                      <th>OUT</th>
                      <th>TOTAL</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      {SUBCAMPOS.map(subcampo => (
                        <td key={subcampo}>
                          <span style={{ fontSize: '1rem', fontWeight: '500' }}>{data[subcampo] || 0}</span>
                        </td>
                      ))}
                      <td className="total-cell">
                        <span style={{ fontSize: '1rem', fontWeight: 'bold' }}>{total}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>

        {/* Observações */}
        {inspection.observacoes && (
          <div className="form-section">
            <h3 className="section-title">📝 Observações</h3>
            <div className="detail-value" style={{ whiteSpace: 'pre-wrap' }}>
              {inspection.observacoes}
            </div>
          </div>
        )}

        {/* Botão Editar */}
        <button
          className="submit-btn"
          onClick={() => navigate(`/editar/${inspection.id}`)}
          data-testid="btn-editar"
          style={{ background: 'linear-gradient(135deg, #00ff88 0%, #00d9ff 100%)' }}
        >
          ✏️ Editar Lançamento
        </button>
      </div>
    </div>
  );
}