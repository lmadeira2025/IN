import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';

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
    militar: '',
    atividade: ''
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
      let results = response.data;

      // Filter by activity type if selected
      if (filters.atividade) {
        results = results.filter(insp => {
          const abordagens = insp.abordagens || {};
          return abordagens[filters.atividade] > 0;
        });
      }

      setInspections(results);
      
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
            <div className="form-group">
              <label className="form-label">Tipo de Atividade</label>
              <select
                className="form-select"
                value={filters.atividade}
                onChange={(e) => setFilters(prev => ({ ...prev, atividade: e.target.value }))}
                data-testid="select-atividade"
              >
                <option value="">Todos</option>
                <option value="ESR">ESR</option>
                <option value="MTA">MTA</option>
                <option value="PEC">PEC</option>
                <option value="TP">TP</option>
                <option value="TC">TC</option>
                <option value="OUT">OUT</option>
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
                    <th>Ação</th>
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