import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Dashboard from "./pages/Dashboard";
import InserirDados from "./pages/InserirDados";
import Relatorios from "./pages/Relatorios";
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
          <Route path="/relatorios" element={<Relatorios />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;