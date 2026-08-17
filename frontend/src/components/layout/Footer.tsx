import { Link } from 'react-router-dom';
import { Globe, Mail, Phone, MapPin, ShoppingBag } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-700 rounded-xl flex items-center justify-center">
                <span className="text-white font-black text-lg">V</span>
              </div>
              <div>
                <div className="font-black text-white text-xl leading-none">VSN TRADERS</div>
                <div className="text-green-400 text-xs font-medium">Premium Wholesale</div>
              </div>
            </div>
            <p className="text-sm leading-relaxed mb-4">
              Your trusted wholesale grocery and trading partner. Premium quality products at the best prices, delivered to your doorstep.
            </p>
            <div className="flex gap-3">
              {[Globe, Globe, Globe].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 bg-slate-800 hover:bg-green-600 rounded-lg flex items-center justify-center transition-colors">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              {[
                { to: '/', label: 'Home' },
                { to: '/shop', label: 'Shop All Products' },
                { to: '/cart', label: 'Shopping Cart' },
                { to: '/orders', label: 'Track Orders' },
                { to: '/account', label: 'My Account' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm hover:text-green-400 transition-colors flex items-center gap-1">
                    <ShoppingBag className="w-3 h-3" /> {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-white font-semibold mb-4">Categories</h4>
            <ul className="space-y-2">
              {['Rice', 'Pulses', 'Spices', 'Oil & Ghee', 'Flour', 'Beverages', 'Snacks', 'Household'].map((cat) => (
                <li key={cat}>
                  <Link to={`/shop?category=${cat}`} className="text-sm hover:text-green-400 transition-colors">
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm">
                <MapPin className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                <span>VSN Traders, Market Road, Mumbai, Maharashtra - 400001</span>
              </li>
              <li className="flex items-center gap-3 text-sm">
                <Phone className="w-4 h-4 text-green-400 flex-shrink-0" />
                <a href="tel:+919876543210" className="hover:text-green-400 transition-colors">+91 98765 43210</a>
              </li>
              <li className="flex items-center gap-3 text-sm">
                <Mail className="w-4 h-4 text-green-400 flex-shrink-0" />
                <a href="mailto:support@vsntraders.com" className="hover:text-green-400 transition-colors">support@vsntraders.com</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} VSN Traders. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-green-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-green-400 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-green-400 transition-colors">Return Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
