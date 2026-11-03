import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Heart, Minus, Plus, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import { DemoFrame, Panel } from '../../shared/DemoFrame.jsx';
import { apiRequest, authToken } from '../../shared/api.js';
import './style.css';
import './theme.css';

const products = [
  { id: 1, name: 'Cloud Ceramic Set', category: 'Home', price: 48, emoji: '☕', tone: 'sand', note: 'Small batch · 2 pieces' },
  { id: 2, name: 'Everyday Tote', category: 'Carry', price: 32, emoji: '👜', tone: 'rose', note: 'Recycled cotton · 3 colors' },
  { id: 3, name: 'Sunday Pour-over', category: 'Home', price: 64, emoji: '🫖', tone: 'blue', note: 'Made for slow mornings' },
  { id: 4, name: 'Soft Form Planter', category: 'Living', price: 28, emoji: '🪴', tone: 'green', note: 'Hand-finished · 4 sizes' },
  { id: 5, name: 'Ridge Desk Lamp', category: 'Living', price: 86, emoji: '💡', tone: 'lilac', note: 'Warm dimmable light' },
  { id: 6, name: 'Field Notes Pack', category: 'Carry', price: 18, emoji: '📓', tone: 'peach', note: 'Three notebooks · 120 pages' },
];
const categoryVisual = { Home: { emoji: '☕', tone: 'sand' }, Carry: { emoji: '👜', tone: 'rose' }, Living: { emoji: '🪴', tone: 'green' } };
const mapProduct = (item) => ({ ...(products.find((visual) => visual.name === item.name) || categoryVisual[item.category] || { emoji: '📦', tone: 'sand' }), ...item, price: Number(item.price), note: item.description });

export default function ShopSphere() {
  const [catalog, setCatalog] = useState([]);
  const [orders, setOrders] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [catalogError, setCatalogError] = useState('');
  const [accountError, setAccountError] = useState('');
  const [category, setCategory] = useState('All objects');
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState('');
  const categories = useMemo(() => ['All objects', ...new Set(catalog.map((item) => item.category))], [catalog]);
  const shown = useMemo(() => catalog.filter((item) => (category === 'All objects' || item.category === category) && item.name.toLowerCase().includes(query.toLowerCase())), [catalog, category, query]);
  const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const total = catalog.reduce((sum, item) => sum + item.price * (cart[item.id] || 0), 0);
  const add = (id) => setCart((current) => ({ ...current, [id]: (current[id] || 0) + 1 }));
  const notify = (message) => { setToast(message); window.setTimeout(() => setToast(''), 2200); };

  useEffect(() => {
    apiRequest('shopsphere', '/products').then((items) => { setCatalog(items.map(mapProduct)); setCatalogError(''); }).catch((error) => setCatalogError(error.message));
  }, []);

  useEffect(() => {
    const refreshOrders = () => {
      if (!authToken('shopsphere')) { setOrders([]); setFavorites([]); setAccountError(''); return; }
      Promise.all([apiRequest('shopsphere', '/orders'), apiRequest('shopsphere', '/favorites')])
        .then(([nextOrders, nextFavorites]) => { setOrders(nextOrders); setFavorites(nextFavorites); setAccountError(''); })
        .catch((error) => setAccountError(error.message));
    };
    refreshOrders();
    window.addEventListener('demo-auth:changed', refreshOrders);
    return () => window.removeEventListener('demo-auth:changed', refreshOrders);
  }, []);

  const toggleFavorite = async (item) => {
    try {
      const favorite = favorites.includes(item.id);
      setFavorites(await apiRequest('shopsphere', `/favorites/${item.id}`, { method: favorite ? 'DELETE' : 'PUT' }));
      notify(favorite ? 'Removed from your favorites' : 'Saved to your account favorites');
    } catch (error) { notify(error.message); }
  };

  const checkout = async () => {
    try {
      const order = await apiRequest('shopsphere', '/orders', { method: 'POST', body: JSON.stringify({ items: Object.entries(cart).filter(([, quantity]) => quantity > 0).map(([productId, quantity]) => ({ productId: Number(productId), quantity })) }) });
      setCart({}); setCartOpen(false); notify(`Order #${order.id} placed and saved`);
      const fresh = await apiRequest('shopsphere', '/products');
      setCatalog(fresh.map(mapProduct));
      setOrders(await apiRequest('shopsphere', '/orders'));
      setCatalogError(''); setAccountError('');
    } catch (error) { notify(error.message); }
  };
  const cancelOrder = async (id) => {
    try {
      const updated = await apiRequest('shopsphere', `/orders/${id}/cancel`, { method: 'PATCH' });
      setOrders((current) => current.map((order) => order.id === id ? updated : order));
      const fresh = await apiRequest('shopsphere', '/products');
      setCatalog(fresh.map(mapProduct));
      setCatalogError(''); setAccountError('');
      notify(`Order #${id} cancelled`);
    } catch (error) { notify(error.message); }
  };

  return <DemoFrame projectKey="shopsphere" theme="atelier" kicker="01 / CURATED COMMERCE" title="ShopSphere" subtitle="Useful things, chosen with care. Explore a small edit of everyday objects and try the cart and checkout flow." action={<button className="demo-button demo-button-primary" onClick={() => setCartOpen(true)}><ShoppingBag size={15} /> Bag <b>{count}</b></button>}>
    <div className="shop-toolbar"><div className="shop-welcome"><span>THE EVERYDAY EDIT <Sparkles size={13} /></span><strong>Good things<br />live here.</strong><p>Considered pieces for home, work, and everywhere in between.</p><button className="demo-button" onClick={() => document.getElementById('shop-products')?.scrollIntoView({ behavior: 'smooth' })}>Explore the edit <ArrowRight size={14} /></button></div><div className="shop-feature"><div className="shop-feature-copy"><small>OBJECTS FOR EVERY DAY</small><h2>Make room<br />for better.</h2><span>Thoughtful materials. Lasting utility.</span></div><div className="shop-feature-art"><span>◒</span><i>№ 01</i></div><span className="shop-feature-tag">SPRING / 26</span></div></div>
    <Panel className="shop-catalog" id="shop-products"><div className="demo-section-heading"><div><h2 className="demo-section-title">The collection</h2><p className="demo-section-subtitle">Live catalog · stock updates after checkout.</p></div><label className="demo-search"><Search size={14} /><input aria-label="Search objects" placeholder="Search objects" value={query} onChange={(event) => setQuery(event.target.value)} /></label></div><div className="shop-filters">{categories.map((item) => <button className={`demo-chip${category === item ? ' active' : ''}`} key={item} onClick={() => setCategory(item)}>{item}</button>)}</div>{catalogError && <p className="shop-api-error" role="status">{catalogError}</p>}{accountError && <p className="shop-api-error" role="status">{accountError}</p>}<div className="shop-grid">{shown.map((item) => <article className="shop-product" key={item.id}><div className={`shop-product-art tone-${item.tone}`}><button className={`shop-heart${favorites.includes(item.id) ? ' is-favorite' : ''}`} aria-label={`${favorites.includes(item.id) ? 'Remove' : 'Save'} ${item.name} ${favorites.includes(item.id) ? 'from' : 'to'} favorites`} aria-pressed={favorites.includes(item.id)} onClick={() => toggleFavorite(item)}><Heart size={15} fill={favorites.includes(item.id) ? 'currentColor' : 'none'} /></button><span>{item.emoji}</span><small>{item.stock} IN STOCK</small></div><div className="shop-product-info"><div><small>{item.category.toUpperCase()}</small><h3>{item.name}</h3><p>{item.note}</p></div><div className="shop-product-buy"><b>${item.price.toFixed(2)}</b><button className="demo-icon-button" aria-label={`Add ${item.name} to bag`} disabled={item.stock < (cart[item.id] || 0) + 1} onClick={() => { add(item.id); notify(`${item.name} added to your bag`); }}><Plus size={16} /></button></div></div></article>)}</div>{catalog.length === 0 && !catalogError && <p className="shop-empty">Loading catalog…</p>}{shown.length === 0 && catalog.length > 0 && <p className="shop-empty">No objects matched that search. Try another name.</p>}</Panel>
    {orders.length > 0 && <Panel className="shop-order-history"><div className="demo-section-heading"><div><h2 className="demo-section-title">Your orders</h2><p className="demo-section-subtitle">Persisted to your account.</p></div></div>{orders.slice(0, 3).map((order) => <div className="shop-order-row" key={order.id}><span>ORDER #{order.id}</span><b>{order.status}</b><strong>${Number(order.total).toFixed(2)}</strong>{order.status === 'PLACED' && <button className="shop-order-cancel" onClick={() => cancelOrder(order.id)}>Cancel</button>}</div>)}</Panel>}
    {cartOpen && <div className="shop-drawer-scrim" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}><aside className="shop-drawer"><div className="shop-drawer-head"><div><small>YOUR SPHERE</small><h2>Shopping bag <span>({count})</span></h2></div><button className="demo-icon-button" onClick={() => setCartOpen(false)} aria-label="Close shopping bag"><X size={17} /></button></div>{count === 0 ? <div className="shop-empty-bag"><span>✳</span><strong>Your bag is waiting.</strong><p>Add a favorite from the collection to see it here.</p></div> : <><div className="shop-cart-lines">{catalog.filter((item) => cart[item.id]).map((item) => <div className="shop-cart-line" key={item.id}><span className={`shop-cart-thumb tone-${item.tone}`}>{item.emoji}</span><div><b>{item.name}</b><small>${item.price.toFixed(2)} · {item.category}</small><div className="shop-qty"><button aria-label={`Remove one ${item.name}`} onClick={() => setCart((current) => ({ ...current, [item.id]: Math.max(0, current[item.id] - 1) }))}><Minus size={12} /></button><span>{cart[item.id]}</span><button aria-label={`Add one ${item.name}`} onClick={() => add(item.id)}><Plus size={12} /></button></div></div><strong>${(item.price * cart[item.id]).toFixed(2)}</strong></div>)}</div><div className="shop-checkout"><div><span>Subtotal</span><b>${total.toFixed(2)}</b></div><small>Inventory is checked again before the order is saved.</small><button className="demo-button demo-button-primary" onClick={checkout}>Place order <ArrowRight size={15} /></button></div></>}</aside></div>}
    {toast && <div className="demo-toast" role="status"><Check size={16} />{toast}</div>}
  </DemoFrame>;
}
