import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Calendar, FileText } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Mapeamento de códigos para tipos de embarcação
const TIPOS_EMBARCACAO = {
  ESR: 'Esporte e Recreio',
  MTA: 'Motos Aquáticas',
  PEC: 'Pesca',
  TP: 'Transporte de Passageiros',
  TC: 'Transporte de Cargas',
  OUT: 'Outras'
};

export default function RelatorioMensalEspecifico() {
  const navigate = useNavigate();
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);

  const generateReport = async () => {
    setLoading(true);
    try {
      const [year, month] = selectedMonth.split('-');
      const startDate = `${year}-${month}-01`;
      const lastDay = new Date(year, month, 0).getDate();
      const endDate = `${year}-${month}-${String(lastDay).padStart(2, '0')}`;

      const response = await axios.get(`${API}/inspections`, {
        params: { start_date: startDate, end_date: endDate }
      });

      const inspections = response.data;

      if (inspections.length === 0) {
        toast.error('Nenhuma inspeção encontrada para o mês selecionado');
        setReportData(null);
        setLoading(false);
        return;
      }

      // 1. Total de inspeções
      const totalInspections = inspections.length;

      // 2. Inspeções por polo (sem duplicar dias) - separando cada ANG
      const poloData = {};
      inspections.forEach(insp => {
        const date = insp.data;
        
        // Processar cada PIN individualmente
        insp.pins.forEach(pin => {
          const polo = `ANG-${pin}`;
          const key = `${polo}-${date}`; // Para evitar duplicação no mesmo dia
          
          if (!poloData[polo]) {
            poloData[polo] = new Set();
          }
          poloData[polo].add(date);
        });
      });

      // Ordenar por número do ANG
      const inspecoesPorPolo = Object.entries(poloData)
        .map(([polo, datesSet]) => ({
          polo,
          totalDias: datesSet.size,
          datas: Array.from(datesSet).sort(),
          angNumber: parseInt(polo.split('-')[1])
        }))
        .sort((a, b) => a.angNumber - b.angNumber);

      // 3. Consolidação de métricas por tipo de embarcação
      const metricsData = {
        abordagens: {},
        notificacoes: {},
        retirada_trafego: {},
        apreensoes: {},
        etilometros: {},
        alcoolemia: {}
      };

      // Inicializar contadores
      Object.keys(TIPOS_EMBARCACAO).forEach(tipo => {
        metricsData.abordagens[tipo] = 0;
        metricsData.notificacoes[tipo] = 0;
        metricsData.retirada_trafego[tipo] = 0;
        metricsData.apreensoes[tipo] = 0;
        metricsData.etilometros[tipo] = 0;
        metricsData.alcoolemia[tipo] = 0;
      });

      // Somar valores
      inspections.forEach(insp => {
        Object.keys(metricsData).forEach(metricKey => {
          const data = insp[metricKey] || {};
          Object.keys(TIPOS_EMBARCACAO).forEach(tipo => {
            metricsData[metricKey][tipo] += data[tipo] || 0;
          });
        });
      });

      // Calcular totais
      const totals = {};
      Object.keys(metricsData).forEach(metricKey => {
        totals[metricKey] = Object.values(metricsData[metricKey]).reduce((sum, val) => sum + val, 0);
      });

      setReportData({
        month: selectedMonth,
        totalInspections,
        inspecoesPorPolo,
        metricsData,
        totals
      });

      toast.success('Relatório gerado com sucesso!');
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      toast.error('Erro ao gerar relatório');
    } finally {
      setLoading(false);
    }
  };

  const formatMonth = (monthStr) => {
    const [year, month] = monthStr.split('-');
    const months = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return `${months[parseInt(month) - 1]}/${year}`;
  };

  const formatDate = (dateStr) => {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  return (
    <div className="insert-container" data-testid="relatorio-mensal-especifico-page">
      <button className="back-btn" onClick={() => navigate('/')} data-testid="btn-voltar">
        ← Voltar ao Dashboard
      </button>

      <div className="insert-header">
        <h1 className="insert-title" data-testid="relatorio-title">
          <FileText size={40} style={{ display: 'inline-block', marginRight: '0.5rem' }} />
          Relatório Mensal Específico
        </h1>
        <p className="dashboard-subtitle">Consolidação completa de dados mensais</p>
      </div>

      <div className="form-container">
        {/* Seleção de Mês */}
        <div className="form-section">
          <h3 className="section-title">
            <Calendar size={20} style={{ display: 'inline-block', marginRight: '0.5rem' }} />
            Selecionar Mês
          </h3>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Mês/Ano</label>
              <input
                type="month"
                className="form-input"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                data-testid="input-month"
              />
            </div>
            <button
              onClick={generateReport}
              className="action-btn"
              disabled={loading}
              style={{ height: 'fit-content', padding: '0.75rem 2rem' }}
              data-testid="btn-gerar"
            >
              {loading ? 'Gerando...' : '📊 Gerar Relatório'}
            </button>
          </div>
        </div>

        {/* Relatório */}
        {reportData && (
          <>
            {/* Título do Relatório */}
            <div className="report-header">
              <h2 className="report-main-title">
                Relatório Mensal — {formatMonth(reportData.month)}
              </h2>
            </div>

            {/* 1. Total de Inspeções */}
            <div className="report-section">
              <h3 className="report-section-title">📋 Quantidade Total de Inspeções</h3>
              <div className="report-highlight">
                <span className="report-highlight-number">{reportData.totalInspections}</span>
                <span className="report-highlight-label">inspeções realizadas</span>
              </div>
            </div>

            {/* 2. Inspeções por Polo */}
            <div className="report-section">
              <h3 className="report-section-title">📍 Inspeções Realizadas por Polo</h3>
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Polo (ANG)</th>
                    <th>Total de Dias com Inspeção</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.inspecoesPorPolo.map((item, idx) => (
                    <tr key={idx}>
                      <td>{item.polo}</td>
                      <td style={{ fontWeight: 'bold', color: '#00d9ff' }}>{item.totalDias}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 3. Dias por Polo */}
            <div className="report-section">
              <h3 className="report-section-title">📅 Dias de Inspeção por Polo</h3>
              {reportData.inspecoesPorPolo.map((item, idx) => (
                <div key={idx} className="polo-dates-container">
                  <h4 className="polo-dates-title">{item.polo}</h4>
                  <div className="polo-dates-list">
                    {item.datas.map((date, didx) => (
                      <span key={didx} className="polo-date-badge">
                        {formatDate(date)}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* 4. Abordagens */}
            <div className="report-section">
              <h3 className="report-section-title">🚤 Abordagens</h3>
              <div className="report-highlight">
                <span className="report-highlight-number">{reportData.totals.abordagens}</span>
                <span className="report-highlight-label">total de abordagens</span>
              </div>
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Tipo de Embarcação</th>
                    <th>Quantidade</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(TIPOS_EMBARCACAO).map(([codigo, nome]) => (
                    <tr key={codigo}>
                      <td>{nome}</td>
                      <td style={{ fontWeight: 'bold' }}>{reportData.metricsData.abordagens[codigo]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 5. Notificações */}
            <div className="report-section">
              <h3 className="report-section-title">📝 Notificações</h3>
              <div className="report-highlight">
                <span className="report-highlight-number">{reportData.totals.notificacoes}</span>
                <span className="report-highlight-label">total de notificações</span>
              </div>
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Tipo de Embarcação</th>
                    <th>Quantidade</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(TIPOS_EMBARCACAO).map(([codigo, nome]) => (
                    <tr key={codigo}>
                      <td>{nome}</td>
                      <td style={{ fontWeight: 'bold' }}>{reportData.metricsData.notificacoes[codigo]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 6. Retiradas de Tráfego */}
            <div className="report-section">
              <h3 className="report-section-title">🚫 Retiradas de Tráfego</h3>
              <div className="report-highlight">
                <span className="report-highlight-number">{reportData.totals.retirada_trafego}</span>
                <span className="report-highlight-label">total de retiradas</span>
              </div>
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Tipo de Embarcação</th>
                    <th>Quantidade</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(TIPOS_EMBARCACAO).map(([codigo, nome]) => (
                    <tr key={codigo}>
                      <td>{nome}</td>
                      <td style={{ fontWeight: 'bold' }}>{reportData.metricsData.retirada_trafego[codigo]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 7. Apreensões */}
            <div className="report-section">
              <h3 className="report-section-title">⚠️ Apreensões</h3>
              <div className="report-highlight">
                <span className="report-highlight-number">{reportData.totals.apreensoes}</span>
                <span className="report-highlight-label">total de apreensões</span>
              </div>
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Tipo de Embarcação</th>
                    <th>Quantidade</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(TIPOS_EMBARCACAO).map(([codigo, nome]) => (
                    <tr key={codigo}>
                      <td>{nome}</td>
                      <td style={{ fontWeight: 'bold' }}>{reportData.metricsData.apreensoes[codigo]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 8. Etilômetros */}
            <div className="report-section">
              <h3 className="report-section-title">🍺 Etilômetros</h3>
              <div className="report-highlight">
                <span className="report-highlight-number">{reportData.totals.etilometros}</span>
                <span className="report-highlight-label">total de etilômetros</span>
              </div>
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Tipo de Embarcação</th>
                    <th>Quantidade</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(TIPOS_EMBARCACAO).map(([codigo, nome]) => (
                    <tr key={codigo}>
                      <td>{nome}</td>
                      <td style={{ fontWeight: 'bold' }}>{reportData.metricsData.etilometros[codigo]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 9. Alcoolemias */}
            <div className="report-section">
              <h3 className="report-section-title">🧪 Alcoolemias</h3>
              <div className="report-highlight">
                <span className="report-highlight-number">{reportData.totals.alcoolemia}</span>
                <span className="report-highlight-label">total de alcoolemias</span>
              </div>
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Tipo de Embarcação</th>
                    <th>Quantidade</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(TIPOS_EMBARCACAO).map(([codigo, nome]) => (
                    <tr key={codigo}>
                      <td>{nome}</td>
                      <td style={{ fontWeight: 'bold' }}>{reportData.metricsData.alcoolemia[codigo]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
