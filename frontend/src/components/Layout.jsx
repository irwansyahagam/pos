import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const menus = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/pos', label: 'Kasir POS' },
  { to: '/sales', label: 'Penjualan' },
  { to: '/products', label: 'Produk', admin: true },
  { to: '/categories', label: 'Kategori', admin: true },
  { to: '/purchases', label: 'Pembelian', admin: true },
  { to: '/customers', label: 'Pelanggan' },
  { to: '/suppliers', label: 'Supplier', admin: true },
  { to: '/reports', label: 'Laporan' },
  { to: '/users', label: 'Pengguna', admin: true },
  { to: '/settings', label: 'Pengaturan', admin: true },
];

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">POS</span>
          <div>
            <strong>POS</strong>
            <small>Point of Sale</small>
          </div>
        </div>
        <nav>
          {menus
            .filter((m) => !m.admin || isAdmin)
            .map((m) => (
              <NavLink key={m.to} to={m.to} end={m.end}>
                {m.label}
              </NavLink>
            ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-chip">
            <strong>{user?.name}</strong>
            <span>{user?.role}</span>
          </div>
          <button type="button" className="btn btn-ghost" onClick={handleLogout}>
            Keluar
          </button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
