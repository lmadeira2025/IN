import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function ConsultarLancamentos() {
  const navigate = useNavigate();
  const [meios, setMeios] = useState([]);
  const [militares, setMilitares] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(false);

  const [filters, setFilters] = useState({
    date: '',
    startDate: '',
    endDate: '',
    meio_cais: '',
    ang: '',
    militar: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [meiosRes, militaresRes] = await Promise.all([
        axios.get(`${API}/meios`),
        axios.get(`${API}/militares`)
      ]);
      setMeios(meiosRes.data.meios);
      setMilitares(militaresRes.data.militares);
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      let params = {};
      
      if (filters.date) {
        params.start_date = filters.date;
        params.end_date = filters.date;
      } else if (filters.startDate && filters.endDate) {
        params.start_date = filters.startDate;
        params.end_date = filters.endDate;
      }
      
      if (filters.meio_cais) {
        params.meio_cais = filters.meio_cais;
      }
      
      if (filters.ang) {
        params.pins = filters.ang;
      }
      
      if (filters.militar) {
        params.militar = filters.militar;
      }

      const response = await axios.get(`${API}/inspections`, { params });
      setInspections(response.data);
      
      if (results.length === 0) {
        toast.info('Nenhum lançamento encontrado com os filtros aplicados');
      }
    } catch (error) {
      console.error('Erro ao buscar lançamentos:', error);
      toast.error('Erro ao buscar lançamentos');
    } finally {
      setLoading(false);
    }
  };

  const getTotalAbordagens = (insp) => {
    const abordagens = insp.abordagens || {};
    return Object.keys(abordagens).reduce((sum, key) => {
      if (key !== 'TOTAL') {
        return sum + (abordagens[key] || 0);
      }
      return sum;
    }, 0);
  };

  const handleDelete = async (inspectionId) => {
    if (window.confirm('Tem certeza que deseja excluir este lançamento?')) {
      try {
        await axios.delete(`${API}/inspections/${inspectionId}`);
        toast.success('Lançamento excluído com sucesso!');
        // Refresh the list
        setInspections(prev => prev.filter(insp => insp.id !== inspectionId));
      } catch (error) {
        console.error('Erro ao excluir lançamento:', error);
        toast.error('Erro ao excluir lançamento');
      }
    }
  };

  return (
    <div className="insert-container" data-testid="consultar-page">
      <button className="back-btn" onClick={() => navigate('/')} data-testid="btn-voltar">
        ← Voltar ao Dashboard
      </button>

      <div className="insert-header">
        <h1 className="insert-title" data-testid="consultar-title">Consultar Lançamentos</h1>
      </div>

      <div className="form-container">
        {/* Filtros */}
        <div className="form-section">
          <h3 className="section-title">🔍 Filtros de Pesquisa</h3>
          
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Data Específica</label>
              <input
                type="date"
                className="form-input"
                value={filters.date}
                onChange={(e) => setFilters(prev => ({ ...prev, date: e.target.value, startDate: '', endDate: '' }))}
                data-testid="input-date"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Data Inicial</label>
              <input
                type="date"
                className="form-input"
                value={filters.startDate}
                onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value, date: '' }))}
                data-testid="input-start-date"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Data Final</label>
              <input
                type="date"
                className="form-input"
                value={filters.endDate}
                onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value, date: '' }))}
                data-testid="input-end-date"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Meio/Cais</label>
              <select
                className="form-select"
                value={filters.meio_cais}
                onChange={(e) => setFilters(prev => ({ ...prev, meio_cais: e.target.value }))}
                data-testid="select-meio-cais"
              >
                <option value="">Todos</option>
                {meios.map((meio, idx) => (
                  <option key={idx} value={meio}>{meio}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">ANG</label>
              <select
                className="form-select"
                value={filters.ang}
                onChange={(e) => setFilters(prev => ({ ...prev, ang: e.target.value }))}
                data-testid="select-ang"
              >
                <option value="">Todos</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(pin => (
                  <option key={pin} value={pin}>ANG-{pin}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Militar</label>
              <select
                className="form-select"
                value={filters.militar}
                onChange={(e) => setFilters(prev => ({ ...prev, militar: e.target.value }))}
                data-testid="select-militar"
              >
                <option value="">Todos</option>
                {militares.map((militar, idx) => (
                  <option key={idx} value={militar}>{militar}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            className="submit-btn"
            onClick={handleSearch}
            disabled={loading}
            data-testid="btn-buscar"
          >
            {loading ? 'Buscando...' : '🔍 Buscar Lançamentos'}
          </button>
        </div>

        {/* Resultados */}
        {inspections.length > 0 && (
          <div className="form-section" style={{ marginTop: '2rem' }}>
            <h3 className="section-title">📋 Resultados ({inspections.length})</h3>
            <div style={{ overflowX: 'auto' }}>
              <table className="metrics-table">
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Meio/Cais</th>
                    <th>ANG</th>
                    <th>Militar</th>
                    <th>Total Abordagens</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {inspections.map((insp, idx) => (
                    <tr key={idx}>
                      <td>{insp.data}</td>
                      <td>{insp.meio_cais}</td>
                      <td>{insp.pins.map(p => `ANG-${p}`).join(', ')}</td>
                      <td>{insp.militares.filter(m => m).slice(0, 2).join(', ')}{insp.militares.filter(m => m).length > 2 ? '...' : ''}</td>
                      <td style={{ fontWeight: 'bold', color: '#00d9ff' }}>{getTotalAbordagens(insp)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', alignItems: 'center' }}>
                          <button
                            onClick={() => navigate(`/detalhes/${insp.id}`)}
                            style={{
                              padding: '0.5rem 1rem',
                              background: 'linear-gradient(135deg, #00d9ff 0%, #00ffcc 100%)',
                              border: 'none',
                              borderRadius: '6px',
                              color: '#0f1419',
                              fontWeight: '600',
                              cursor: 'pointer',
                              fontSize: '0.875rem'
                            }}
                            data-testid={`btn-abrir-${idx}`}
                          >
                            Abrir
                          </button>
                          <button
                            onClick={() => handleDelete(insp.id)}
                            style={{
                              padding: '0.5rem',
                              background: 'rgba(239, 68, 68, 0.1)',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              borderRadius: '6px',
                              color: '#ef4444',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
                              e.currentTarget.style.borderColor = '#ef4444';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                              e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)';
                            }}
                            title="Excluir lançamento"
                            data-testid={`btn-excluir-${idx}`}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}