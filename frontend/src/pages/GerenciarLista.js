import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { GripVertical, Plus, Trash2, Edit2, Check, X } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function GerenciarLista() {
  const navigate = useNavigate();
  const { tipo } = useParams(); // 'militares' ou 'meios'
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newItem, setNewItem] = useState('');
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingValue, setEditingValue] = useState('');
  const [draggedIndex, setDraggedIndex] = useState(null);

  const isMilitares = tipo === 'militares';
  const title = isMilitares ? 'Lista de Militares' : 'Lista de Meios/Cais';

  useEffect(() => {
    fetchList();
  }, [tipo]);

  const fetchList = async () => {
    try {
      const endpoint = isMilitares ? 'militares' : 'meios';
      const response = await axios.get(`${API}/${endpoint}`);
      const data = isMilitares ? response.data.militares : response.data.meios;
      setItems(data);
    } catch (error) {
      console.error('Erro ao buscar lista:', error);
      toast.error('Erro ao carregar lista');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    if (newItem.trim()) {
      setItems([...items, newItem.trim()]);
      setNewItem('');
      toast.success('Item adicionado');
    }
  };

  const handleDelete = (index) => {
    if (window.confirm('Tem certeza que deseja excluir este item?')) {
      setItems(items.filter((_, i) => i !== index));
      toast.success('Item excluído');
    }
  };

  const handleEdit = (index) => {
    setEditingIndex(index);
    setEditingValue(items[index]);
  };

  const handleSaveEdit = () => {
    if (editingValue.trim()) {
      const newItems = [...items];
      newItems[editingIndex] = editingValue.trim();
      setItems(newItems);
      setEditingIndex(null);
      setEditingValue('');
      toast.success('Item editado');
    }
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditingValue('');
  };

  const handleDragStart = (index) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    
    if (draggedIndex === null || draggedIndex === index) return;
    
    const newItems = [...items];
    const draggedItem = newItems[draggedIndex];
    
    newItems.splice(draggedIndex, 1);
    newItems.splice(index, 0, draggedItem);
    
    setItems(newItems);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const endpoint = isMilitares ? 'militares' : 'meios';
      await axios.put(`${API}/${endpoint}`, { items });
      toast.success('Listas atualizadas com sucesso.');
      setTimeout(() => navigate('/configuracoes'), 1500);
    } catch (error) {
      console.error('Erro ao salvar lista:', error);
      toast.error('Erro ao salvar lista');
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
    <div className="insert-container" data-testid="gerenciar-lista-page">
      <button className="back-btn" onClick={() => navigate('/configuracoes')} data-testid="btn-voltar">
        ← Voltar às Configurações
      </button>

      <div className="insert-header">
        <h1 className="insert-title" data-testid="gerenciar-title">{title}</h1>
        <p className="dashboard-subtitle">Total de itens: {items.length}</p>
      </div>

      <div className="form-container">
        {/* Add New Item */}
        <div className="form-section">
          <h3 className="section-title">➕ Adicionar Novo Item</h3>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <input
              type="text"
              className="form-input"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
              placeholder={`Digite o nome do ${isMilitares ? 'militar' : 'meio/cais'}...`}
              style={{ flex: 1 }}
              data-testid="input-novo-item"
            />
            <button
              onClick={handleAdd}
              className="action-btn"
              style={{ width: 'auto', padding: '0.75rem 2rem' }}
              data-testid="btn-adicionar"
            >
              <Plus size={20} />
              Adicionar
            </button>
          </div>
        </div>

        {/* List Items */}
        <div className="form-section">
          <h3 className="section-title">📋 Lista Completa (Arraste para reordenar)</h3>
          <div className="list-container">
            {items.map((item, index) => (
              <div
                key={index}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={`list-item ${draggedIndex === index ? 'dragging' : ''}`}
                data-testid={`item-${index}`}
              >
                <div className="list-item-drag">
                  <GripVertical size={20} style={{ color: '#8b92a3', cursor: 'grab' }} />
                </div>
                
                <div className="list-item-number">{index + 1}</div>
                
                {editingIndex === index ? (
                  <input
                    type="text"
                    value={editingValue}
                    onChange={(e) => setEditingValue(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSaveEdit()}
                    className="list-item-edit-input"
                    autoFocus
                    data-testid={`input-edit-${index}`}
                  />
                ) : (
                  <div className="list-item-text">{item}</div>
                )}
                
                <div className="list-item-actions">
                  {editingIndex === index ? (
                    <>
                      <button
                        onClick={handleSaveEdit}
                        className="list-item-btn success"
                        title="Salvar"
                        data-testid={`btn-save-${index}`}
                      >
                        <Check size={18} />
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="list-item-btn cancel"
                        title="Cancelar"
                        data-testid={`btn-cancel-${index}`}
                      >
                        <X size={18} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => handleEdit(index)}
                        className="list-item-btn edit"
                        title="Editar"
                        data-testid={`btn-edit-${index}`}
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(index)}
                        className="list-item-btn delete"
                        title="Excluir"
                        data-testid={`btn-delete-${index}`}
                      >
                        <Trash2 size={18} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          className="submit-btn"
          disabled={saving}
          data-testid="btn-salvar-lista"
        >
          {saving ? 'Salvando...' : '💾 Salvar Alterações'}
        </button>
      </div>
    </div>
  );
}