import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, Menu, X, Zap, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { SearchBar } from './SearchBar';

export function Navbar({ onOpenCart }: { onOpenCart: () => void }) {
  const { user, signOut } = useAuth();
  const { summary } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const navigate = useNavigate();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Shop' },
  ];

  async function handleSignOut() {
    await signOut();
    setMenuOpen(false);
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-30 border-b border-navy-100 bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-4">
        <Link to="/" className="flex shrink-0 items-center gap-2" onClick={() => setMenuOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-600 text-white">
            <Zap className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-navy-900">
            Nova<span className="text-accent-600">Cart</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'text-accent-600' : 'text-navy-600 hover:text-navy-900'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden flex-1 md:block md:px-4">
          <SearchBar />
        </div>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <button
            className="rounded-lg p-2 text-navy-600 hover:bg-navy-50 md:hidden"
            onClick={() => setMobileSearchOpen((v) => !v)}
            aria-label="Search"
          >
            <Search className="h-5 w-5" />
          </button>
          {user ? (
            <div className="relative hidden md:block">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-navy-700 hover:bg-navy-50"
              >
                <UserIcon className="h-5 w-5" />
                <span className="max-w-24 truncate">{user.email}</span>
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 overflow-hidden rounded-xl border border-navy-100 bg-white shadow-card-hover">
                  <Link
                    to="/orders"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm text-navy-700 hover:bg-navy-50"
                  >
                    My Orders
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-navy-700 hover:bg-navy-50"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn-secondary hidden px-4 md:inline-flex">
              <LogIn className="h-4 w-4" />
              Sign In
            </Link>
          )}
          <button
            onClick={onOpenCart}
            className="relative rounded-lg p-2 text-navy-600 hover:bg-navy-50"
            aria-label={`Open cart, ${summary.itemCount} items`}
          >
            <ShoppingCart className="h-5 w-5" />
            {summary.itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-600 px-1 text-xs font-bold text-white">
                {summary.itemCount}
              </span>
            )}
          </button>
          <button
            className="rounded-lg p-2 text-navy-600 hover:bg-navy-50 md:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileSearchOpen && (
        <div className="border-t border-navy-100 px-4 py-3 md:hidden">
          <SearchBar autoFocus onNavigate={() => setMobileSearchOpen(false)} />
        </div>
      )}

      {menuOpen && (
        <div className="border-t border-navy-100 bg-white px-4 py-3 md:hidden">
          {user ? (
            <div className="flex flex-col gap-1">
              <span className="truncate px-3 py-1.5 text-xs text-navy-400">{user.email}</span>
              <Link to="/orders" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-navy-700 hover:bg-navy-50">
                My Orders
              </Link>
              <button onClick={handleSignOut} className="rounded-lg px-3 py-2 text-left text-sm font-medium text-navy-700 hover:bg-navy-50">
                Sign Out
              </button>
            </div>
          ) : (
            <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-primary w-full">
              Sign In
            </Link>
          )}
          <div className="mt-2 flex flex-col gap-1 border-t border-navy-100 pt-2">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'text-accent-600' : 'text-navy-700 hover:bg-navy-50'}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
