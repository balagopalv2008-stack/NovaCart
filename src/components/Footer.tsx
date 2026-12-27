import { Link } from 'react-router-dom';
import { Zap, Github, Twitter, Instagram } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-navy-100 bg-white">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-600 text-white">
              <Zap className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-bold text-navy-900">
              Nova<span className="text-accent-600">Cart</span>
            </span>
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-navy-500">
            Premium tech essentials, thoughtfully curated and delivered to your door.
          </p>
          <div className="mt-4 flex gap-3">
            {[Twitter, Instagram, Github].map((Icon, i) => (
              <span key={i} className="flex h-9 w-9 items-center justify-center rounded-lg border border-navy-100 text-navy-400 transition-colors hover:border-accent-200 hover:text-accent-600">
                <Icon className="h-4 w-4" />
              </span>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-navy-900">Shop</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/products" className="text-navy-500 hover:text-accent-600">All Products</Link></li>
            <li><Link to="/products?category=audio" className="text-navy-500 hover:text-accent-600">Audio</Link></li>
            <li><Link to="/products?category=wearables" className="text-navy-500 hover:text-accent-600">Wearables</Link></li>
            <li><Link to="/products?category=smart-home" className="text-navy-500 hover:text-accent-600">Smart Home</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-navy-900">Support</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><span className="text-navy-500">Shipping &amp; Returns</span></li>
            <li><span className="text-navy-500">Warranty</span></li>
            <li><span className="text-navy-500">Contact Us</span></li>
            <li><span className="text-navy-500">FAQ</span></li>
          </ul>
        </div>
        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-navy-900">Company</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><span className="text-navy-500">About NovaCart</span></li>
            <li><span className="text-navy-500">Careers</span></li>
            <li><span className="text-navy-500">Privacy Policy</span></li>
            <li><span className="text-navy-500">Terms of Service</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-100 py-5">
        <p className="container-page text-center text-xs text-navy-400">
          © {new Date().getFullYear()} NovaCart. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
