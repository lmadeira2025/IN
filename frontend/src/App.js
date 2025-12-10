import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Dashboard from "./pages/Dashboard";
import InserirDados from "./pages/InserirDados";
import Relatorios from "./pages/Relatorios";
import ConsultarLancamentos from "./pages/ConsultarLancamentos";
import DetalhesLancamento from "./pages/DetalhesLancamento";
import EditarLancamento from "./pages/EditarLancamento";
import Configuracoes from "./pages/Configuracoes";
import GerenciarLista from "./pages/GerenciarLista";
import RelatorioMensalEspecifico from "./pages/RelatorioMensalEspecifico";
import "@/App.css";

function App() {
  return (
    <div className="App">
      <Toaster 
        position="top-right"
        theme="dark"
        richColors
        toastOptions={{
          style: {
            background: 'rgba(26, 31, 46, 0.95)',
            border: '1px solid rgba(0, 217, 255, 0.3)',
            color: '#e0e6ed',
          },
        }}
      />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/inserir" element={<InserirDados />} />
          <Route path="/consultar" element={<ConsultarLancamentos />} />
          <Route path="/detalhes/:id" element={<DetalhesLancamento />} />
          <Route path="/editar/:id" element={<EditarLancamento />} />
          <Route path="/relatorios" element={<Relatorios />} />
          <Route path="/relatorio-mensal-especifico" element={<RelatorioMensalEspecifico />} />
          <Route path="/configuracoes" element={<Configuracoes />} />
          <Route path="/configuracoes/:tipo" element={<GerenciarLista />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;