import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';

if (pdfMake && pdfFonts) {
  pdfMake.vfs = pdfFonts.pdfMake?.vfs || pdfFonts.vfs || {};
}

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const REPORT_TYPES = [
  { id: 'daily', title: 'Relatório Diário', desc: 'Inspeções de um dia específico' },
  { id: 'monthly', title: 'Relatório Mensal', desc: 'Inspeções de um mês' },
  { id: 'period', title: 'Relatório por Período', desc: 'Inspeções em um intervalo de datas' }
];

export default function Relatorios() {
  const navigate = useNavigate();
  const [reportType, setReportType] = useState(null); // Start with no selection
  const [meios, setMeios] = useState([]);
  const [loading, setLoading] = useState(false);

  const [filters, setFilters] = useState({
    selectedPins: [],
    selectAllPins: false,
    selectedMeios: [],
    selectAllMeios: false,
    date: new Date().toISOString().split('T')[0],
    month: new Date().toISOString().slice(0, 7),
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    fetchMeios();
  }, []);

  const fetchMeios = async () => {
    try {
      const response = await axios.get(`${API}/meios`);
      setMeios(response.data.meios);
    } catch (error) {
      console.error('Erro ao buscar meios:', error);
    }
  };

  const handlePinToggle = (pin) => {
    setFilters(prev => ({
      ...prev,
      selectedPins: prev.selectedPins.includes(pin)
        ? prev.selectedPins.filter(p => p !== pin)
        : [...prev.selectedPins, pin],
      selectAllPins: false
    }));
  };

  const handleSelectAllPins = () => {
    if (filters.selectAllPins) {
      setFilters(prev => ({ ...prev, selectedPins: [], selectAllPins: false }));
    } else {
      const allPinsExcept12 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
      setFilters(prev => ({ ...prev, selectedPins: allPinsExcept12, selectAllPins: true }));
    }
  };

  const handleMeioToggle = (meio) => {
    setFilters(prev => ({
      ...prev,
      selectedMeios: prev.selectedMeios.includes(meio)
        ? prev.selectedMeios.filter(m => m !== meio)
        : [...prev.selectedMeios, meio],
      selectAllMeios: false
    }));
  };

  const handleSelectAllMeios = () => {
    if (filters.selectAllMeios) {
      setFilters(prev => ({ ...prev, selectedMeios: [], selectAllMeios: false }));
    } else {
      setFilters(prev => ({ ...prev, selectedMeios: [...meios], selectAllMeios: true }));
    }
  };

  const generateReport = async () => {
    setLoading(true);
    try {
      let startDate, endDate;

      if (reportType === 'daily') {
        startDate = endDate = filters.date;
      } else if (reportType === 'monthly') {
        const [year, month] = filters.month.split('-');
        startDate = `${year}-${month}-01`;
        const lastDay = new Date(year, month, 0).getDate();
        endDate = `${year}-${month}-${lastDay}`;
      } else {
        startDate = filters.startDate;
        endDate = filters.endDate;
      }

      if (!startDate || !endDate) {
        if (reportType === 'daily') {
          toast.error('Data inválida');
        } else if (reportType === 'period') {
          toast.error('Período inválido');
        } else {
          toast.error('Data ou período inválido');
        }
        setLoading(false);
        return;
      }

      const response = await axios.get(`${API}/inspections`, {
        params: { start_date: startDate, end_date: endDate }
      });

      const inspections = response.data;

      if (inspections.length === 0) {
        if (reportType === 'daily') {
          toast.error('Data inválida');
        } else if (reportType === 'period') {
          toast.error('Período inválido');
        } else {
          toast.error('Nenhuma inspeção encontrada para o período selecionado');
        }
        setLoading(false);
        return;
      }

      // Filter by selected PINs and Meios
      let filteredInspections = inspections;

      if (filters.selectedPins.length > 0) {
        filteredInspections = filteredInspections.filter(insp => 
          insp.pins.some(pin => filters.selectedPins.includes(pin))
        );
      }

      if (filters.selectedMeios.length > 0) {
        filteredInspections = filteredInspections.filter(insp => 
          filters.selectedMeios.includes(insp.meio_cais)
        );
      }

      if (filteredInspections.length === 0) {
        if (reportType === 'daily') {
          toast.error('Data inválida');
        } else if (reportType === 'period') {
          toast.error('Período inválido');
        } else {
          toast.error('Nenhuma inspeção encontrada com os filtros aplicados');
        }
        setLoading(false);
        return;
      }

      // Calculate total abordagens
      let totalAbordagens = 0;
      const horimetrosData = []; // For daily report only

      filteredInspections.forEach(insp => {
        // Sum all abordagens subcampos except TOTAL
        const abordagens = insp.abordagens || {};
        Object.keys(abordagens).forEach(key => {
          if (key !== 'TOTAL') {
            totalAbordagens += abordagens[key] || 0;
          }
        });

        // Collect horimetro data for daily report
        if (reportType === 'daily' && insp.horimetro && insp.horimetro.trim() !== '') {
          horimetrosData.push({
            meio: insp.meio_cais,
            horimetro: insp.horimetro
          });
        }
      });

      // Build PDF content
      const pdfContent = [
        { text: 'Projeto-IN', style: 'header' },
        { text: 'Relatório de Inspeções Navais', style: 'subheader' },
        { text: `Tipo: ${REPORT_TYPES.find(t => t.id === reportType).title}`, style: 'info' },
        { text: `Período: ${startDate} ${reportType === 'daily' ? '' : 'até ' + endDate}`, style: 'info' },
        { text: `\nTOTAL DE ABORDAGENS: ${totalAbordagens}`, style: 'totalAbordagens', margin: [0, 10, 0, 20] }
      ];

      // Add Horímetro/Odômetro section only for daily reports
      if (reportType === 'daily' && horimetrosData.length > 0) {
        pdfContent.push(
          { text: 'Horímetro/Odômetro', style: 'sectionHeader' },
          {
            table: {
              headerRows: 1,
              widths: ['*', '*'],
              body: [
                ['Meio/Cais', 'Horímetro/Odômetro'],
                ...horimetrosData.map(h => [h.meio, h.horimetro])
              ]
            },
            layout: 'lightHorizontalLines',
            margin: [0, 5, 0, 20]
          }
        );
      }

      // Generate PDF
      const docDefinition = {
        content: pdfContent,
        styles: {
          header: {
            fontSize: 22,
            bold: true,
            alignment: 'center',
            margin: [0, 0, 0, 10]
          },
          subheader: {
            fontSize: 16,
            bold: true,
            alignment: 'center',
            margin: [0, 0, 0, 20]
          },
          info: {
            fontSize: 12,
            margin: [0, 5, 0, 5]
          },
          totalAbordagens: {
            fontSize: 16,
            bold: true,
            color: '#1a5490',
            margin: [0, 10, 0, 20]
          },
          sectionHeader: {
            fontSize: 14,
            bold: true,
            margin: [0, 15, 0, 10],
            color: '#1a5490'
          }
        },
        defaultStyle: {
          fontSize: 10
        }
      };

      pdfMake.createPdf(docDefinition).download(`relatorio-${reportType}-${startDate}.pdf`);
      toast.success('Relatório gerado com sucesso!');
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      toast.error('Erro ao gerar relatório');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reports-container" data-testid="relatorios-page">
      <button className="back-btn" onClick={() => navigate('/')} data-testid="btn-voltar">
        ← Voltar ao Dashboard
      </button>

      <div className="reports-header">
        <h1 className="reports-title" data-testid="relatorios-title">Relatórios</h1>
      </div>

      {/* Report Type Selection */}
      <div className="report-types">
        {REPORT_TYPES.map(type => (
          <div
            key={type.id}
            className={`report-type-card ${reportType === type.id ? 'active' : ''}`}
            onClick={() => setReportType(type.id)}
            data-testid={`report-type-${type.id}`}
          >
            <h3 className="report-type-title">{type.title}</h3>
            <p className="report-type-desc">{type.desc}</p>
          </div>
        ))}
      </div>

      {/* Filters - Only show when a report type is selected */}
      {reportType && (
        <div className="filters-container">
        <div className="filter-section">
          <h3 className="section-title">📍 Selecionar PIN (ANG)</h3>
          
          {/* 3 Dropdowns for individual ANG selection */}
          <div className="form-row" style={{ marginBottom: '1rem' }}>
            {[1, 2, 3].map(dropdownNum => (
              <div key={dropdownNum} className="form-group">
                <label className="form-label">ANG {dropdownNum}</label>
                <select
                  className="form-select"
                  value={filters[`ang${dropdownNum}`] || ''}
                  onChange={(e) => {
                    const value = parseInt(e.target.value);
                    setFilters(prev => ({ ...prev, [`ang${dropdownNum}`]: value || null }));
                    if (value && !filters.selectedPins.includes(value)) {
                      setFilters(prev => ({ ...prev, selectedPins: [...prev.selectedPins, value] }));
                    }
                  }}
                  data-testid={`select-ang-${dropdownNum}`}
                >
                  <option value="">Selecione...</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(pin => (
                    <option key={pin} value={pin}>ANG-{pin}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {/* Checkbox to select all */}
          <div className="checkbox-label">
            <input
              type="checkbox"
              checked={filters.selectAllPins}
              onChange={handleSelectAllPins}
              data-testid="checkbox-all-pins"
            />
            <span>Selecionar todos (exceto ANG-12)</span>
          </div>
        </div>

        <div className="filter-section">
          <h3 className="section-title">⚓ Selecionar Meio/Cais</h3>
          
          {/* 1 Dropdown for Meio/Cais selection */}
          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <label className="form-label">Meio/Cais</label>
            <select
              className="form-select"
              value={filters.selectedMeioDropdown || ''}
              onChange={(e) => {
                const value = e.target.value;
                setFilters(prev => ({ ...prev, selectedMeioDropdown: value }));
                if (value && !filters.selectedMeios.includes(value)) {
                  setFilters(prev => ({ ...prev, selectedMeios: [...prev.selectedMeios, value] }));
                }
              }}
              data-testid="select-meio-cais"
            >
              <option value="">Selecione...</option>
              {meios.map((meio, idx) => (
                <option key={idx} value={meio}>{meio}</option>
              ))}
            </select>
          </div>

          {/* Checkbox to select all */}
          <div className="checkbox-label">
            <input
              type="checkbox"
              checked={filters.selectAllMeios}
              onChange={handleSelectAllMeios}
              data-testid="checkbox-all-meios"
            />
            <span>Selecionar todos</span>
          </div>
        </div>

        <div className="filter-section">
          <h3 className="section-title">📅 Período</h3>
          {reportType === 'daily' && (
            <div className="form-group">
              <label className="form-label">Data</label>
              <input
                type="date"
                className="form-input"
                value={filters.date}
                onChange={(e) => setFilters(prev => ({ ...prev, date: e.target.value }))}
                data-testid="input-date"
              />
            </div>
          )}
          {reportType === 'monthly' && (
            <div className="form-group">
              <label className="form-label">Mês/Ano</label>
              <input
                type="month"
                className="form-input"
                value={filters.month}
                onChange={(e) => setFilters(prev => ({ ...prev, month: e.target.value }))}
                data-testid="input-month"
              />
            </div>
          )}
          {reportType === 'period' && (
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Data Início</label>
                <input
                  type="date"
                  className="form-input"
                  value={filters.startDate}
                  onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
                  data-testid="input-start-date"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Data Fim</label>
                <input
                  type="date"
                  className="form-input"
                  value={filters.endDate}
                  onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
                  data-testid="input-end-date"
                />
              </div>
            </div>
          )}
        </div>

          <button
            className="generate-btn"
            onClick={generateReport}
            disabled={loading}
            data-testid="btn-gerar-relatorio"
          >
            {loading ? 'Gerando...' : '📄 Gerar Relatório PDF'}
          </button>
        </div>
      )}
    </div>
  );
}