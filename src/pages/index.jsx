import Layout from "./Layout.jsx";

import Dashboard from "./Dashboard";

import Clientes from "./Clientes";

import NovaFatura from "./NovaFatura";

import Faturas from "./Faturas";

import Financeiro from "./Financeiro";

import Orcamentos from "./Orcamentos";

import VisualizarOrcamento from "./VisualizarOrcamento";

import SimularCotacao from "./SimularCotacao";

import ImportarCotacao from "./ImportarCotacao";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {

    Dashboard: Dashboard,

    Clientes: Clientes,

    NovaFatura: NovaFatura,

    Faturas: Faturas,

    Financeiro: Financeiro,

    Orcamentos: Orcamentos,

    VisualizarOrcamento: VisualizarOrcamento,

    SimularCotacao: SimularCotacao,

    ImportarCotacao: ImportarCotacao,

}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);

    return (
        <Layout currentPageName={currentPage}>
            <Routes>

                    <Route path="/" element={<Dashboard />} />


                <Route path="/Dashboard" element={<Dashboard />} />

                <Route path="/Clientes" element={<Clientes />} />

                <Route path="/NovaFatura" element={<NovaFatura />} />

                <Route path="/Faturas" element={<Faturas />} />

                <Route path="/Financeiro" element={<Financeiro />} />

                <Route path="/Orcamentos" element={<Orcamentos />} />

                <Route path="/VisualizarOrcamento" element={<VisualizarOrcamento />} />

                <Route path="/SimularCotacao" element={<SimularCotacao />} />

                <Route path="/ImportarCotacao" element={<ImportarCotacao />} />

            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}