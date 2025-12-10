import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, Users, Anchor } from 'lucide-react';

export default function Configuracoes() {
  const navigate = useNavigate();

  return (
    <div className="insert-container" data-testid="configuracoes-page">
      <button className="back-btn" onClick={() => navigate('/')} data-testid="btn-voltar">
        ← Voltar ao Dashboard
      </button>

      <div className="insert-header">
        <h1 className="insert-title" data-testid="configuracoes-title">
          <Settings size={40} style={{ display: 'inline-block', marginRight: '0.5rem' }} />
          Configurações
        </h1>
        <p className="dashboard-subtitle">Gerenciar Listas do Sistema</p>
      </div>

      <div className="form-container">
        <div className="form-section">
          <h3 className="section-title">Selecione qual lista deseja configurar</h3>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '2rem',
            marginTop: '2rem'
          }}>
            {/* Card Militares */}
            <div 
              className="config-card"
              onClick={() => navigate('/configuracoes/militares')}
              data-testid="card-militares"
            >
              <div className="config-card-icon">
                <Users size={48} />
              </div>
              <h3 className="config-card-title">Gerenciar Lista de Militares</h3>
              <p className="config-card-desc">
                Adicionar, editar, remover e reordenar militares cadastrados no sistema
              </p>
            </div>

            {/* Card Meios/Cais */}
            <div 
              className="config-card"
              onClick={() => navigate('/configuracoes/meios')}
              data-testid="card-meios"
            >
              <div className="config-card-icon">
                <Anchor size={48} />
              </div>
              <h3 className="config-card-title">Gerenciar Lista de Meios/Cais</h3>
              <p className="config-card-desc">
                Adicionar, editar, remover e reordenar meios e cais cadastrados no sistema
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}