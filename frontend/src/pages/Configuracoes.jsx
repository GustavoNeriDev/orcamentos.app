import Icone from '../components/Icone.jsx';

export default function Configuracoes({ tema, aoEscolherTema }) {
  return (
    <section className="card">
      <header className="card-topo"><Icone nome="ajustes" /><h2>Configurações</h2></header>
      <div className="card-corpo">
        <h3>Aparência</h3>
        <p className="nota">Escolha como o sistema aparece. A escolha fica salva neste navegador.</p>
        <div className="seg">
          <button className={tema === 'claro' ? 'ativo' : ''} onClick={() => aoEscolherTema('claro')}>Tela clara</button>
          <button className={tema === 'escuro' ? 'ativo' : ''} onClick={() => aoEscolherTema('escuro')}>Tela escura</button>
        </div>
      </div>
    </section>
  );
}
