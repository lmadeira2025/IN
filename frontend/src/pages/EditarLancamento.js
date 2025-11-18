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

export default function EditarLancamento() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [meios, setMeios] = useState([]);
  const [militares, setMilitares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    data: '',
    meio_cais: '',
    pins: [],
    horimetro: '',
    militares: ['', '', '', '', ''],
    abordagens: { ESR: 0, MTA: 0, PEC: 0, TP: 0, TC: 0, OUT: 0, TOTAL: 0 },
    notificacoes: { ESR: 0, MTA: 0, PEC: 0, TP: 0, TC: 0, OUT: 0, TOTAL: 0 },
    retirada_trafego: { ESR: 0, MTA: 0, PEC: 0, TP: 0, TC: 0, OUT: 0, TOTAL: 0 },
    apreensoes: { ESR: 0, MTA: 0, PEC: 0, TP: 0, TC: 0, OUT: 0, TOTAL: 0 },
    etilometros: { ESR: 0, MTA: 0, PEC: 0, TP: 0, TC: 0, OUT: 0, TOTAL: 0 },
    alcoolemia: { ESR: 0, MTA: 0, PEC: 0, TP: 0, TC: 0, OUT: 0, TOTAL: 0 },
    observacoes: ''
  });

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [meiosRes, militaresRes, inspectionRes] = await Promise.all([
        axios.get(`${API}/meios`),
        axios.get(`${API}/militares`),
        axios.get(`${API}/inspections/${id}`)
      ]);
      
      setMeios(meiosRes.data.meios);
      setMilitares(militaresRes.data.militares);
      
      const inspection = inspectionRes.data;
      setFormData({
        data: inspection.data,
        meio_cais: inspection.meio_cais,
        pins: inspection.pins,
        horimetro: inspection.horimetro,
        militares: inspection.militares,
        abordagens: inspection.abordagens,
        notificacoes: inspection.notificacoes,
        retirada_trafego: inspection.retirada_trafego,
        apreensoes: inspection.apreensoes,
        etilometros: inspection.etilometros,
        alcoolemia: inspection.alcoolemia,
        observacoes: inspection.observacoes
      });
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
      toast.error('Erro ao carregar dados para edição');
      navigate('/consultar');
    } finally {
      setLoading(false);
    }
  };

  const handlePinToggle = (pinNumber) => {
    setFormData(prev => ({
      ...prev,
      pins: prev.pins.includes(pinNumber)
        ? prev.pins.filter(p => p !== pinNumber)
        : [...prev.pins, pinNumber]
    }));
  };

  const handleMilitarChange = (index, value) => {
    const newMilitares = [...formData.militares];
    newMilitares[index] = value;
    setFormData(prev => ({ ...prev, militares: newMilitares }));
  };

  const handleMetricChange = (metricKey, subcampo, value) => {
    const numValue = parseInt(value) || 0;
    const newMetric = { ...formData[metricKey], [subcampo]: numValue };
    
    // Calculate total
    const total = SUBCAMPOS.reduce((sum, key) => sum + (newMetric[key] || 0), 0);
    newMetric.TOTAL = total;
    
    setFormData(prev => ({ ...prev, [metricKey]: newMetric }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.meio_cais) {
      toast.error('Selecione um Meio/Cais');
      return;
    }
    
    if (formData.pins.length === 0) {
      toast.error('Selecione pelo menos um PIN');
      return;
    }

    setSaving(true);
    try {
      await axios.put(`${API}/inspections/${id}`, formData);
      toast.success('Alterações salvas com sucesso!');
      setTimeout(() => navigate(`/detalhes/${id}`), 1500);
    } catch (error) {
      console.error('Erro ao salvar alterações:', error);
      toast.error('Erro ao salvar alterações');
    } finally {
      setSaving(false);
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

  return (
    <div className="insert-container" data-testid="editar-page">
      <button className="back-btn" onClick={() => navigate(`/detalhes/${id}`)} data-testid="btn-voltar">
        ← Voltar aos Detalhes
      </button>

      <div className="insert-header">
        <h1 className="insert-title" data-testid="editar-title">Editar Lançamento</h1>
      </div>

      <form className="form-container" onSubmit={handleSubmit}>
        {/* Informações Básicas */}
        <div className="form-section">
          <h3 className="section-title">📋 Informações Básicas</h3>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Data</label>
              <input
                type="date"
                className="form-input"
                value={formData.data}
                onChange={(e) => setFormData(prev => ({ ...prev, data: e.target.value }))}
                data-testid="input-data"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Meio/Cais</label>
              <select
                className="form-select"
                value={formData.meio_cais}
                onChange={(e) => setFormData(prev => ({ ...prev, meio_cais: e.target.value }))}
                data-testid="select-meio-cais"
              >
                <option value="">Selecione...</option>
                {meios.map((meio, idx) => (
                  <option key={idx} value={meio}>{meio}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Horímetro/Odômetro</label>
              <input
                type="text"
                className="form-input"
                value={formData.horimetro}
                onChange={(e) => setFormData(prev => ({ ...prev, horimetro: e.target.value }))}
                placeholder="Ex: 1234/5678"
                data-testid="input-horimetro"
              />
            </div>
          </div>
        </div>

        {/* PIN Selection */}
        <div className="form-section">
          <h3 className="section-title">📍 Seleção de PIN (ANG)</h3>
          <div className="checkbox-grid">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(pin => (
              <div key={pin} className="checkbox-item">
                <input
                  type="checkbox"
                  id={`pin-${pin}`}
                  checked={formData.pins.includes(pin)}
                  onChange={() => handlePinToggle(pin)}
                  data-testid={`checkbox-pin-${pin}`}
                />
                <label htmlFor={`pin-${pin}`}>{pin}</label>
              </div>
            ))}
          </div>
        </div>

        {/* Militares */}
        <div className="form-section">
          <h3 className="section-title">👥 Militares</h3>
          <div className="form-row">
            {[0, 1, 2, 3, 4].map(idx => (
              <div key={idx} className="form-group">
                <label className="form-label">Militar {idx + 1}</label>
                <select
                  className="form-select"
                  value={formData.militares[idx]}
                  onChange={(e) => handleMilitarChange(idx, e.target.value)}
                  data-testid={`select-militar-${idx + 1}`}
                >
                  <option value="">Selecione...</option>
                  {militares.map((militar, midx) => (
                    <option key={midx} value={militar}>{militar}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* Métricas */}
        <div className="form-section">
          <h3 className="section-title">📊 Métricas Operacionais</h3>
          {METRICS.map(metric => (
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
                        <input
                          type="number"
                          min="0"
                          value={formData[metric.key][subcampo]}
                          onChange={(e) => handleMetricChange(metric.key, subcampo, e.target.value)}
                          data-testid={`input-${metric.key}-${subcampo.toLowerCase()}`}
                        />
                      </td>
                    ))}
                    <td className="total-cell">
                      <span data-testid={`total-${metric.key}`}>{formData[metric.key].TOTAL}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ))}
        </div>

        {/* Observações */}
        <div className="form-section">
          <h3 className="section-title">📝 Observações</h3>
          <textarea
            className="form-textarea"
            value={formData.observacoes}
            onChange={(e) => setFormData(prev => ({ ...prev, observacoes: e.target.value }))}
            placeholder="Adicione observações sobre esta inspeção..."
            data-testid="textarea-observacoes"
          />
        </div>

        <button type="submit" className="submit-btn" disabled={saving} data-testid="btn-salvar-alteracoes">
          {saving ? 'Salvando...' : '💾 Salvar Alterações'}
        </button>
      </form>
    </div>
  );
}
