import Z from 'react';
import { useEffect, useMemo, useState } from 'react';
import { Routes, Route, Navigate, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, ArrowLeftRight, ChartNoAxesCombined, LogOut,
  Menu, X, Bell, Search, Plus, Pencil, Trash2, ArrowDownToLine,
  ArrowUpFromLine, Boxes, AlertTriangle, TrendingUp, CircleDollarSign,
  ClipboardList, ChevronRight, Warehouse, Check, Eye, EyeOff
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { initialProducts, initialMovements, money, dateTime } from './data';

const read = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};
const useStored = (key, fallback) => {
  const [value, setValue] = useState(() => read(key, fallback));
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value]);
  return [value, setValue];
};

function App() {
  const [products, setProducts] = useStored('ss-products', initialProducts);
  const [movements, setMovements] = useStored('ss-movements', initialMovements);
  const [logged, setLogged] = useState(() => sessionStorage.getItem('ss-login') === 'yes');
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const logout = () => { sessionStorage.removeItem('ss-login'); setLogged(false); navigate('/login'); };
  const pageTitles = {'/':'Visão geral','/produtos':'Gestão de produtos','/movimentacoes':'Movimentação de estoque','/relatorios':'Relatórios'};
  const title = pageTitles[location.pathname] || 'SmartStock';

  if (!logged && location.pathname !== '/login') return <Navigate to="/login" replace />;
  if (logged && location.pathname === '/login') return <Navigate to="/" replace />;

  return (
    <Routes>
      <Route path="/login" element={<Login onLogin={() => { sessionStorage.setItem('ss-login','yes'); setLogged(true); navigate('/'); }} />} />
      <Route path="/*" element={<div className="app-shell">
        <Sidebar mobileOpen={mobileOpen} close={() => setMobileOpen(false)} logout={logout} />
        <main className="main-area">
          <header className="topbar">
            <button className="icon-btn mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Abrir menu">{mobileOpen ? <X/> : <Menu/>}</button>
            <div><span className="eyebrow">SMARTSTOCK / PAINEL</span><h1>{title}</h1></div>
            <div className="top-actions"><button className="icon-btn" title="Notificações"><Bell size={19}/><i className="notification-dot"/></button><div className="avatar">RS</div><div className="user-meta"><strong>Administrador</strong><span>Gestor de estoque</span></div></div>
          </header>
          <div className="page-content">
            <Routes>
              <Route path="/" element={<Dashboard products={products} movements={movements}/>} />
              <Route path="/produtos" element={<Products products={products} setProducts={setProducts}/>} />
              <Route path="/movimentacoes" element={<Movements products={products} setProducts={setProducts} movements={movements} setMovements={setMovements}/>} />
              <Route path="/relatorios" element={<Reports products={products} movements={movements}/>} />
              <Route path="*" element={<Navigate to="/" replace/>}/>
            </Routes>
          </div>
        </main>
      </div>} />
    </Routes>
  );
}

function Sidebar({ mobileOpen, close, logout }) {
  const links = [
    {to:'/', label:'Dashboard', icon:LayoutDashboard},
    {to:'/produtos', label:'Produtos', icon:Package},
    {to:'/movimentacoes', label:'Movimentações', icon:ArrowLeftRight},
    {to:'/relatorios', label:'Relatórios', icon:ChartNoAxesCombined}
  ];
  return <>
    {mobileOpen && <button className="mobile-backdrop" onClick={close} aria-label="Fechar menu"/>}
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Warehouse size={22}/></div><div><strong>Smart<span>Stock</span></strong><small>GESTÃO INTELIGENTE</small></div><button className="icon-btn close-menu" onClick={close}><X/></button></div>
      <div className="workspace"><div className="workspace-icon">S</div><div><strong>Minha empresa</strong><small>Plano administrativo</small></div><ChevronRight size={16}/></div>
      <span className="nav-caption">MENU PRINCIPAL</span>
      <nav>{links.map(({to,label,icon:Icon}) => <NavLink key={to} to={to} end={to==='/'} onClick={close} className={({isActive})=>`nav-link ${isActive?'active':''}`}><Icon size={19}/><span>{label}</span>{to==='/produtos'&&<span className="nav-arrow">›</span>}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon">?</div><strong>Precisa de ajuda?</strong><p>Consulte as informações do seu estoque.</p></div><button className="nav-link logout" onClick={logout}><LogOut size={19}/><span>Sair da conta</span></button><div className="sidebar-version">SmartStock v1.0.0</div></div>
    </aside>
  </>;
}

function Login({ onLogin }) {
  const [email,setEmail] = useState('admin@smartstock.com');
  const [password,setPassword] = useState('123456');
  const [show,setShow] = useState(false);
  const [error,setError] = useState('');
  const submit = e => { e.preventDefault(); if (!email.includes('@') || password.length < 4) { setError('Informe um e-mail válido e uma senha com pelo menos 4 caracteres.'); return; } setError(''); onLogin(); };
  return <div className="login-page"><div className="login-art"><div className="login-art-grid"/><div className="login-brand"><div className="brand-mark"><Warehouse/></div><strong>Smart<span>Stock</span></strong></div><div className="art-copy"><span className="pill-light">CONTROLE INTELIGENTE</span><h1>Seu estoque<br/>sob <em>controle.</em></h1><p>Organize produtos, acompanhe movimentações e tome decisões melhores com uma visão completa do seu estoque.</p><div className="art-stats"><div><strong>100%</strong><span>Visibilidade</span></div><div><strong>24/7</strong><span>Organização</span></div><div><strong>+ Fácil</strong><span>Gestão</span></div></div></div><div className="art-footer">SMARTSTOCK · GESTÃO INTELIGENTE DE ESTOQUE</div></div><div className="login-form-side"><form className="login-card" onSubmit={submit}><div className="mobile-login-brand"><div className="brand-mark"><Warehouse/></div><strong>Smart<span>Stock</span></strong></div><span className="eyebrow">BEM-VINDO DE VOLTA</span><h2>Acesse sua conta</h2><p className="muted">Entre com seus dados para continuar.</p><label>E-mail</label><div className="input-wrap"><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="seu@email.com" required/></div><label>Senha</label><div className="input-wrap"><input type={show?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Digite sua senha" required/><button type="button" className="password-toggle" onClick={()=>setShow(!show)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>{error&&<p className="form-error">{error}</p>}<button className="primary-btn login-submit" type="submit">Entrar na plataforma <ChevronRight size={18}/></button><div className="demo-hint"><Check size={15}/> Acesso demonstrativo: use os dados preenchidos ou qualquer e-mail e senha válidos.</div><span className="login-copy">© 2026 SmartStock. Todos os direitos reservados.</span></form></div></div>;
}

function PageHeading({eyebrow,title,description,action}) { return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2><p>{description}</p></div>{action}</div>; }
function StatCard({label,value,detail,icon:Icon,tone='blue'}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={21}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div></div>; }
function Dashboard({products,movements}) {
  const low = products.filter(p=>p.quantity<=p.minStock);
  const totalUnits = products.reduce((s,p)=>s+Number(p.quantity),0);
  const inventoryValue = products.reduce((s,p)=>s+p.quantity*p.price,0);
  const chartData = ['Informática','Acessórios','Móveis','Outros'].map(category=>({category,quantidade:products.filter(p=>p.category===category).reduce((s,p)=>s+p.quantity,0)}));
  return <><PageHeading eyebrow="RESUMO DO ESTOQUE" title="Visão geral" description="Acompanhe os principais indicadores da sua operação." action={<span className="date-chip">{new Intl.DateTimeFormat('pt-BR',{dateStyle:'long'}).format(new Date())}</span>}/><div className="stats-grid"><StatCard label="Produtos cadastrados" value={products.length} detail="Itens diferentes no catálogo" icon={Package}/><StatCard label="Unidades em estoque" value={totalUnits.toLocaleString('pt-BR')} detail="Quantidade total disponível" icon={Boxes} tone="purple"/><StatCard label="Estoque baixo" value={low.length} detail="Produtos precisam de atenção" icon={AlertTriangle} tone="orange"/><StatCard label="Valor em estoque" value={money(inventoryValue)} detail="Valor estimado dos produtos" icon={CircleDollarSign} tone="green"/></div><div className="dashboard-grid"><section className="panel chart-panel"><div className="panel-heading"><div><h3>Quantidade por categoria</h3><p>Distribuição das unidades cadastradas</p></div><span className="panel-tag">ESTOQUE ATUAL</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{top:12,right:10,left:-22,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5"/><XAxis dataKey="category" axisLine={false} tickLine={false} tick={{fill:'#8490a3',fontSize:11}}/><YAxis axisLine={false} tickLine={false} tick={{fill:'#8490a3',fontSize:11}}/><Tooltip cursor={{fill:'#f5f7fb'}}/><Bar dataKey="quantidade" fill="#5367e8" radius={[6,6,0,0]} barSize={34}/></BarChart></ResponsiveContainer></div></section><section className="panel low-panel"><div className="panel-heading"><div><h3>Estoque precisa de atenção</h3><p>Produtos no limite ou abaixo do mínimo</p></div><span className="warning-count">{low.length}</span></div>{low.length===0?<div className="empty-state"><Check/>Nenhum produto com estoque baixo.</div>:<div className="low-list">{low.slice(0,5).map(p=><div className="low-item" key={p.id}><div className="product-mini">{p.name.slice(0,1)}</div><div className="low-name"><strong>{p.name}</strong><span>{p.category}</span></div><span className="stock-badge">{p.quantity} un.</span></div>)}</div>}</section></div><section className="panel table-panel"><div className="panel-heading"><div><h3>Movimentações recentes</h3><p>Últimas atualizações do estoque</p></div><span className="panel-tag">HISTÓRICO</span></div><MovementTable movements={movements.slice(0,5)}/></section></>;
}

function Products({products,setProducts}) {
  const [query,setQuery]=useState(''); const [modal,setModal]=useState(false); const [editing,setEditing]=useState(null);
  const filtered=products.filter(p=>(p.name+' '+p.sku+' '+p.category).toLowerCase().includes(query.toLowerCase()));
  const save = item => { if(editing) setProducts(products.map(p=>p.id===editing.id?{...item,id:editing.id}:p)); else setProducts([...products,{...item,id:Date.now()}]); setModal(false); setEditing(null); };
  const remove = p => { if(window.confirm(`Deseja excluir "${p.name}"?`)) setProducts(products.filter(x=>x.id!==p.id)); };
  return <><PageHeading eyebrow="CATÁLOGO" title="Gestão de produtos" description="Cadastre, consulte e mantenha seus produtos organizados." action={<button className="primary-btn" onClick={()=>{setEditing(null);setModal(true)}}><Plus size={18}/> Novo produto</button>}/><div className="panel"><div className="toolbar"><div className="search-box"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar por nome, SKU ou categoria..."/></div><span className="results-count">{filtered.length} produto(s)</span></div><div className="table-scroll"><table><thead><tr><th>PRODUTO</th><th>CATEGORIA</th><th>SKU</th><th>QUANTIDADE</th><th>PREÇO UNITÁRIO</th><th>STATUS</th><th>AÇÕES</th></tr></thead><tbody>{filtered.map(p=><tr key={p.id}><td><div className="table-product"><div className="product-mini">{p.name.slice(0,1)}</div><strong>{p.name}</strong></div></td><td>{p.category}</td><td className="sku">{p.sku}</td><td><strong>{p.quantity} un.</strong></td><td>{money(p.price)}</td><td><span className={`status ${p.quantity<=p.minStock?'status-low':'status-ok'}`}>{p.quantity<=p.minStock?'Estoque baixo':'Disponível'}</span></td><td><div className="row-actions"><button className="action-btn" title="Editar" onClick={()=>{setEditing(p);setModal(true)}}><Pencil size={16}/></button><button className="action-btn danger" title="Excluir" onClick={()=>remove(p)}><Trash2 size={16}/></button></div></td></tr>)}</tbody></table>{filtered.length===0&&<div className="empty-state">Nenhum produto encontrado.</div>}</div></div>{modal&&<ProductModal product={editing} onClose={()=>setModal(false)} onSave={save}/>}</>;
}

function ProductModal({product,onClose,onSave}) {
  const [form,setForm]=useState(product||{name:'',category:'Informática',sku:'',quantity:0,minStock:5,price:0});
  const change=e=>setForm({...form,[e.target.name]:e.target.type==='number'?Number(e.target.value):e.target.value});
  const submit=e=>{e.preventDefault();onSave(form)};
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><form className="modal" onSubmit={submit}><div className="modal-head"><div><span className="eyebrow">CATÁLOGO</span><h3>{product?'Editar produto':'Cadastrar produto'}</h3></div><button type="button" className="icon-btn" onClick={onClose}><X/></button></div><div className="form-grid"><div className="field full"><label>Nome do produto</label><input name="name" value={form.name} onChange={change} required placeholder="Ex.: Mouse sem fio"/></div><div className="field"><label>Categoria</label><select name="category" value={form.category} onChange={change}><option>Informática</option><option>Acessórios</option><option>Móveis</option><option>Outros</option></select></div><div className="field"><label>SKU / Código</label><input name="sku" value={form.sku} onChange={change} required placeholder="Ex.: INF-007"/></div><div className="field"><label>Quantidade</label><input type="number" min="0" name="quantity" value={form.quantity} onChange={change} required/></div><div className="field"><label>Estoque mínimo</label><input type="number" min="0" name="minStock" value={form.minStock} onChange={change} required/></div><div className="field full"><label>Preço unitário (R$)</label><input type="number" min="0" step="0.01" name="price" value={form.price} onChange={change} required/></div></div><div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancelar</button><button className="primary-btn" type="submit">Salvar produto</button></div></form></div>;
}

function Movements({products,setProducts,movements,setMovements}) {
  const [type,setType]=useState('Entrada'); const [productId,setProductId]=useState(products[0]?.id||''); const [quantity,setQuantity]=useState(1); const [note,setNote]=useState(''); const [message,setMessage]=useState('');
  const submit=e=>{e.preventDefault();const p=products.find(x=>x.id===Number(productId));if(!p)return;if(type==='Saída'&&quantity>p.quantity){setMessage('A quantidade de saída não pode ser maior que o estoque disponível.');return;}if(quantity<1){setMessage('Informe uma quantidade maior que zero.');return;}setProducts(products.map(x=>x.id===p.id?{...x,quantity:x.quantity+(type==='Entrada'?quantity:-quantity)}:x));setMovements([{id:Date.now(),productId:p.id,productName:p.name,type,quantity,date:new Date().toISOString(),note:note||'Movimentação manual'},...movements]);setMessage('Movimentação registrada com sucesso!');setQuantity(1);setNote('');};
  return <><><PageHeading eyebrow="OPERAÇÃO" title="Movimentação de estoque" description="Registre entradas e saídas e acompanhe o histórico." /></><div className="movement-grid"><form className="panel movement-form" onSubmit={submit}><div className="panel-heading"><div><h3>Nova movimentação</h3><p>Atualize a quantidade disponível</p></div><div className="round-icon"><ArrowLeftRight /></div></div><div className="field"><label>Tipo de movimentação</label><div className="type-switch"><button type="button" className={type === 'Entrada' ? 'selected entry' : ''} onClick={() => setType('Entrada')}><ArrowDownToLine size={17} /> Entrada</button><button type="button" className={type === 'Saída' ? 'selected exit' : ''} onClick={() => setType('Saída')}><ArrowUpFromLine size={17} /> Saída</button></div></div><div className="field"><label>Produto</label><select value={productId} onChange={e => setProductId(e.target.value)} required>{products.map(p => <option key={p.id} value={p.id}>{p.name} — {p.quantity} em estoque</option>)}</select></div><div className="field"><label>Quantidade</label><input type="number" min="1" value={quantity} onChange={e => setQuantity(Number(e.target.value))} required /></div><div className="field"><label>Observação (opcional)</label><input value={note} onChange={e => setNote(e.target.value)} placeholder="Ex.: Reposição de fornecedor" /></div>{message && <div className={`notice ${message.includes('sucesso') ? 'success' : 'error'}`}>{message}</div>}<button className="primary-btn full-btn" type="submit">Registrar {type.toLowerCase()}</button></form><div className="panel movement-info"><div className="panel-heading"><div><h3>Resumo rápido</h3><p>Situação atual do estoque</p></div></div><div className="quick-stat"><div className="quick-icon green"><ArrowDownToLine /></div><div><span>Entradas registradas</span><strong>{movements.filter(m => m.type === 'Entrada').length}</strong></div></div><div className="quick-stat"><div className="quick-icon orange"><ArrowUpFromLine /></div><div><span>Saídas registradas</span><strong>{movements.filter(m => m.type === 'Saída').length}</strong></div></div><div className="quick-stat"><div className="quick-icon blue"><ClipboardList /></div><div><span>Total de movimentações</span><strong>{movements.length}</strong></div></div><div className="info-note"><AlertTriangle size={17} /><p>As movimentações atualizam automaticamente a quantidade dos produtos cadastrados.</p></div></div></div><section className="panel table-panel"><div className="panel-heading"><div><h3>Histórico de movimentações</h3><p>Entradas e saídas registradas no sistema</p></div></div><MovementTable movements={movements} /></section></>
}

function MovementTable({movements}) {
  if(!movements.length)return <div className="empty-state">Nenhuma movimentação registrada.</div>;
  return <div className="table-scroll"><table><thead><tr><th>PRODUTO</th><th>TIPO</th><th>QUANTIDADE</th><th>DATA E HORA</th><th>OBSERVAÇÃO</th></tr></thead><tbody>{movements.map(m=><tr key={m.id}><td><strong>{m.productName}</strong></td><td><span className={`movement-type ${m.type==='Entrada'?'in':'out'}`}>{m.type==='Entrada'?<ArrowDownToLine size={14}/>:<ArrowUpFromLine size={14}/>} {m.type}</span></td><td><strong>{m.type==='Entrada'?'+':'−'}{m.quantity} un.</strong></td><td>{dateTime(m.date)}</td><td>{m.note||'—'}</td></tr>)}</tbody></table></div>;
}

function Reports({products,movements}) {
  const low=products.filter(p=>p.quantity<=p.minStock);
  const inCount=movements.filter(m=>m.type==='Entrada').reduce((s,m)=>s+m.quantity,0);
  const outCount=movements.filter(m=>m.type==='Saída').reduce((s,m)=>s+m.quantity,0);
  const categories=[...new Set(products.map(p=>p.category))].map(c=>({name:c,value:products.filter(p=>p.category===c).reduce((s,p)=>s+p.quantity,0)}));
  const colors=['#596be8','#25b98a','#f2a64b','#9b72d5','#e16b87'];
  return <><PageHeading eyebrow="ANÁLISE E DESEMPENHO" title="Relatórios" description="Uma visão consolidada dos produtos e das movimentações." action={<button className="secondary-btn" onClick={()=>window.print()}>Imprimir relatório</button>}/><div className="stats-grid report-stats"><StatCard label="Produtos cadastrados" value={products.length} detail="No catálogo" icon={Package}/><StatCard label="Estoque baixo" value={low.length} detail="Abaixo ou no mínimo" icon={AlertTriangle} tone="orange"/><StatCard label="Unidades que entraram" value={inCount} detail="Movimentações de entrada" icon={ArrowDownToLine} tone="green"/><StatCard label="Unidades que saíram" value={outCount} detail="Movimentações de saída" icon={ArrowUpFromLine} tone="purple"/></div><div className="dashboard-grid"><section className="panel chart-panel"><div className="panel-heading"><div><h3>Estoque por categoria</h3><p>Participação de cada categoria</p></div></div><div className="pie-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categories} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={3}>{categories.map((entry,i)=><Cell key={entry.name} fill={colors[i%colors.length]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div><div className="legend">{categories.map((c,i)=><span key={c.name}><i style={{background:colors[i%colors.length]}}/>{c.name} <b>{c.value}</b></span>)}</div></section><section className="panel low-panel"><div className="panel-heading"><div><h3>Produtos com estoque baixo</h3><p>Itens que precisam de reposição</p></div></div>{low.length===0?<div className="empty-state">Todos os produtos estão acima do mínimo.</div>:low.map(p=><div className="report-low-item" key={p.id}><div><strong>{p.name}</strong><span>Mínimo: {p.minStock} unidades</span></div><b>{p.quantity} un.</b></div>)}</section></div><section className="panel table-panel"><div className="panel-heading"><div><h3>Resumo de movimentações</h3><p>Histórico completo para acompanhamento</p></div></div><MovementTable movements={movements}/></section></>;
}

export default App;