import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Clock3, Leaf, Minus, Plus, Search, ShoppingBasket, Truck } from 'lucide-react';
import { DemoFrame, Metric, Panel } from '../../shared/DemoFrame.jsx';
import { apiRequest, authToken } from '../../shared/api.js';
import './style.css';
import './theme.css';

const produce = [
  { id: 1, name: 'Heirloom tomatoes', farm: 'Sunrise Patch', price: 4.5, unit: 'per basket', group: 'Vegetables', emoji: '🍅', tone: 'tomato', detail: 'Sweet, sun-ripened mix' },
  { id: 2, name: 'Market greens', farm: 'Riverbend Farm', price: 3.75, unit: 'per bunch', group: 'Greens', emoji: '🥬', tone: 'greens', detail: 'Picked this morning' },
  { id: 3, name: 'Honeycrisp apples', farm: 'North Orchard', price: 5.25, unit: 'per bag', group: 'Fruit', emoji: '🍎', tone: 'apple', detail: 'Crisp with a floral finish' },
  { id: 4, name: 'Rainbow carrots', farm: 'Sunrise Patch', price: 3.25, unit: 'per bunch', group: 'Vegetables', emoji: '🥕', tone: 'carrot', detail: 'A little sweet, very bright' },
  { id: 5, name: 'Fresh basil', farm: 'Riverbend Farm', price: 2.5, unit: 'per bunch', group: 'Greens', emoji: '🌿', tone: 'basil', detail: 'Fragrant, tender leaves' },
  { id: 6, name: 'Golden pears', farm: 'North Orchard', price: 4.75, unit: 'per bag', group: 'Fruit', emoji: '🍐', tone: 'pear', detail: 'Soft, juicy, locally grown' },
];
const categories = ['Everything', 'Vegetables', 'Greens', 'Fruit'];

export default function GreenBasket() {
  const [catalog, setCatalog] = useState([]);
  const [orders, setOrders] = useState([]);
  const [catalogError, setCatalogError] = useState('');
  const [ordersError, setOrdersError] = useState('');
  const [category, setCategory] = useState('Everything');
  const [query, setQuery] = useState('');
  const [basket, setBasket] = useState({});
  const [toast, setToast] = useState('');
  const shown = useMemo(() => catalog.filter((item) => (category === 'Everything' || item.group === category) && item.name.toLowerCase().includes(query.toLowerCase())), [catalog, category, query]);
  const count = Object.values(basket).reduce((sum, quantity) => sum + quantity, 0);
  const subtotal = catalog.reduce((sum, item) => sum + item.price * (basket[item.id] || 0), 0);
  const update = (id, delta) => setBasket((current) => ({ ...current, [id]: Math.max(0, (current[id] || 0) + delta) }));
  const notify = (message) => { setToast(message); window.setTimeout(() => setToast(''), 2100); };
  useEffect(() => {
    apiRequest('greenbasket', '/produce').then((items) => {
      setCatalog(items.map((item) => ({ ...produce.find((visual) => visual.name === item.name), ...item, group: item.category, price: Number(item.price), detail: item.description })));
      setCatalogError('');
    }).catch((error) => setCatalogError(error.message));
    const loadOrders = () => {
      if (!authToken('greenbasket')) { setOrders([]); setOrdersError(''); return; }
      apiRequest('greenbasket', '/orders').then((items) => { setOrders(items); setOrdersError(''); }).catch((error) => setOrdersError(error.message));
    };
    loadOrders(); window.addEventListener('demo-auth:changed', loadOrders);
    return () => window.removeEventListener('demo-auth:changed', loadOrders);
  }, []);
  const checkout = async () => {
    try {
      const order = await apiRequest('greenbasket', '/orders', { method: 'POST', body: JSON.stringify({ items: Object.entries(basket).filter(([, quantity]) => quantity > 0).map(([produceId, quantity]) => ({ produceId: Number(produceId), quantity })) }) });
      setBasket({}); notify(`Order #${order.id} saved · ${Number(order.total).toFixed(2)} total`);
      const refreshed = await apiRequest('greenbasket', '/produce');
      setCatalog(refreshed.map((item) => ({ ...produce.find((visual) => visual.name === item.name), ...item, group: item.category, price: Number(item.price), detail: item.description })));
      setCatalogError(''); setOrders(await apiRequest('greenbasket', '/orders')); setOrdersError('');
    } catch (error) { notify(error.message); }
  };
  const cancelOrder = async (id) => {
    try {
      await apiRequest('greenbasket', `/orders/${id}/cancel`, { method: 'PATCH' });
      setOrders(await apiRequest('greenbasket', '/orders'));
      const refreshed = await apiRequest('greenbasket', '/produce');
      setCatalog(refreshed.map((item) => ({ ...produce.find((visual) => visual.name === item.name), ...item, group: item.category, price: Number(item.price), detail: item.description })));
      setCatalogError(''); setOrdersError('');
      notify(`Order #${id} cancelled`);
    } catch (error) { notify(error.message); }
  };

  return <DemoFrame projectKey="greenbasket" theme="harvest" kicker="06 / FROM AROUND THE CORNER" title="GreenBasket" subtitle="Good food, close to home. Shop seasonal produce from neighborhood growers and build a fresh basket for the week." action={<span className="green-basket-count"><ShoppingBasket size={15} /> {count} items <b>${subtotal.toFixed(2)}</b></span>}>
    <div className="green-welcome"><div className="green-welcome-copy"><span>LOCAL HARVEST · LIVE INVENTORY</span><h2>Fresh from<br />your neighbors.</h2><p>Picked close. Delivered with care.</p><button className="demo-button demo-button-primary" onClick={() => document.getElementById('market-list')?.scrollIntoView({ behavior: 'smooth' })}>Shop this week <ArrowRight size={14} /></button></div><div className="green-sun"/><div className="green-hills green-hills-back"/><div className="green-hills green-hills-front"/><div className="green-farm-label"><Leaf size={14} /> LOCAL FARM NETWORK <i /> DATABASE CATALOG</div></div>
    <div className="green-metrics"><Metric label="Local growers" value={new Set(catalog.map((item) => item.farm)).size} change="In this live catalog" icon={Leaf} /><Metric label="Produce listings" value={catalog.length} change="Inventory from database" icon={Truck} /><Metric label="My orders" value={orders.length} change="Persisted to your account" icon={Clock3} /></div>
    <Panel className="green-market" id="market-list"><div className="demo-section-heading"><div><h2 className="demo-section-title">This week’s harvest</h2><p className="demo-section-subtitle">Stock is checked again when your order is placed.</p></div><label className="demo-search"><Search size={14} /><input aria-label="Search produce" placeholder="Find something fresh" value={query} onChange={(event) => setQuery(event.target.value)} /></label></div><div className="green-filter-row">{categories.map((item) => <button className={`demo-chip${category === item ? ' active' : ''}`} key={item} onClick={() => setCategory(item)}>{item}</button>)}</div>{catalogError && <p className="green-empty" role="status">{catalogError}</p>}<div className="green-grid">{shown.map((item) => <article className="green-produce-card" key={item.id}><div className={`green-produce-art produce-${item.tone}`}><span>{item.emoji}</span><small>{item.stock} AVAILABLE</small></div><div className="green-produce-copy"><span>{item.group.toUpperCase()} <i /> {item.farm}</span><h3>{item.name}</h3><p>{item.detail}</p><div className="green-produce-buy"><div><b>${item.price.toFixed(2)}</b><small>{item.unit} · {item.stock} left</small></div>{basket[item.id] ? <div className="green-quantity"><button aria-label={`Remove ${item.name}`} onClick={() => update(item.id, -1)}><Minus size={13} /></button><b>{basket[item.id]}</b><button aria-label={`Add ${item.name}`} disabled={basket[item.id] >= item.stock} onClick={() => update(item.id, 1)}><Plus size={13} /></button></div> : <button className="demo-button demo-button-primary green-add" disabled={item.stock < 1} onClick={() => { update(item.id, 1); notify(`${item.name} added to your basket`); }}><Plus size={14} /> Add</button>}</div></div></article>)}</div>{catalog.length === 0 && !catalogError && <p className="green-empty">Loading the live harvest…</p>}{shown.length === 0 && catalog.length > 0 && <p className="green-empty">Nothing found in this harvest. Try a different search.</p>}</Panel>
    {ordersError && <p className="green-empty" role="status">{ordersError}</p>}
    {orders.length > 0 && <Panel className="green-order-history"><div className="demo-section-heading"><div><h2 className="demo-section-title">My recent orders</h2><p className="demo-section-subtitle">Orders saved for your account.</p></div></div>{orders.slice(0, 3).map((order) => <div className="green-order-row" key={order.id}><span>#{order.id} · {order.status}</span><b>${Number(order.total).toFixed(2)}</b><small>{order.items.length} items</small>{order.status === 'RECEIVED' && <button className="green-order-cancel" onClick={() => cancelOrder(order.id)}>Cancel</button>}</div>)}</Panel>}
    {count > 0 && <Panel className="green-checkout"><div><span className="green-check-icon"><Check size={15} /></span><div><b>Your basket is coming together.</b><small>{count} local {count === 1 ? 'item' : 'items'} · Stock checked at order time</small></div></div><strong>${subtotal.toFixed(2)}</strong><button className="demo-button demo-button-primary" onClick={checkout}>Place order <ArrowRight size={14} /></button></Panel>}
    {toast && <div className="demo-toast" role="status"><Check size={16} />{toast}</div>}
  </DemoFrame>;
}
