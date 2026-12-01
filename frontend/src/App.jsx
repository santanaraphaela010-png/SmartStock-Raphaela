import { lazy, Suspense } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider";
import { EstoqueProvider } from "./context/EstoqueProvider";
import { ToastProvider } from "./context/ToastProvider";
import { TemaProvider } from "./context/TemaProvider";
import { LayoutApp } from "./components/layout/LayoutApp";
import { RotaProtegida } from "./components/layout/RotaProtegida";
import { Carregando } from "./components/ui";
import Login from "./pages/Login";

// Cada tela é carregada sob demanda (código menor no primeiro acesso).
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Produtos = lazy(() => import("./pages/Produtos"));
const Movimentacoes = lazy(() => import("./pages/Movimentacoes"));
const Relatorios = lazy(() => import("./pages/Relatorios"));
const Configuracoes = lazy(() => import("./pages/Configuracoes"));
const NaoEncontrada = lazy(() => import("./pages/NaoEncontrada"));

/** Rotas da aplicação. O HashRouter (#/rota) funciona em hospedagem estática como o GitHub Pages. */
export function Rotas() {
  return (
    <Suspense fallback={<Carregando />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <RotaProtegida>
              <EstoqueProvider>
                <LayoutApp />
              </EstoqueProvider>
            </RotaProtegida>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/produtos" element={<Produtos />} />
          <Route path="/movimentacoes" element={<Movimentacoes />} />
          <Route
            path="/relatorios"
            element={
              <RotaProtegida permissao="verRelatorios">
                <Relatorios />
              </RotaProtegida>
            }
          />
          <Route
            path="/configuracoes"
            element={
              <RotaProtegida permissao="gerenciarCategorias">
                <Configuracoes />
              </RotaProtegida>
            }
          />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <TemaProvider>
      <ToastProvider>
        <AuthProvider>
          <HashRouter>
            <Rotas />
          </HashRouter>
        </AuthProvider>
      </ToastProvider>
    </TemaProvider>
  );
}
