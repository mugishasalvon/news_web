import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 py-8">
    <div className="max-w-7xl mx-auto px-4">
      <div className="flex min-w-0 flex-col gap-8 border-b border-slate-800 pb-8 mb-8 lg:flex-row">
        <Link to="/" aria-label="INTEGO NEWS home" className="inline-flex items-center">
          <img src="/intego-news-logo.png" alt="INTEGO NEWS" className="h-9 w-auto" />
        </Link>
        <div className="flex flex-wrap gap-6">
          <a href="#" className="text-slate-400 hover:text-brand-500 transition">Facebook</a>
          <a href="#" className="text-slate-400 hover:text-brand-500 transition">Twitter</a>
          <a href="#" className="text-slate-400 hover:text-brand-500 transition">Instagram</a>
        </div>
        <div className="ml-auto">
          {/* Admin login hidden; access dashboard directly via /admin/dashboard */}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-6 mb-8 md:grid-cols-4 md:gap-8">
        <div>
          <h3 className="text-white font-semibold mb-4">Platform</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/" className="hover:text-brand-500 transition">Home</Link></li>
            <li><Link to="/about" className="hover:text-brand-500 transition">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-brand-500 transition">Contact Us</Link></li>
            <li><Link to="/trending" className="hover:text-brand-500 transition">Trending</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-4">Categories</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><a href="#" className="hover:text-brand-500 transition">Politics</a></li>
            <li><a href="#" className="hover:text-brand-500 transition">Technology</a></li>
            <li><a href="#" className="hover:text-brand-500 transition">Business</a></li>
            <li><a href="#" className="hover:text-brand-500 transition">Health</a></li>
          </ul>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-4">Company</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><a href="#" className="hover:text-brand-500 transition">Editorial Policy</a></li>
            <li><Link to="/privacy" className="hover:text-brand-500 transition">Privacy</Link></li>
            <li><Link to="/terms" className="hover:text-brand-500 transition">Terms &amp; Conditions</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-4">Contact</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>contact@example.com</li>
            <li>+1-555-0100</li>
            <li>123 News Avenue, Media City</li>
          </ul>
        </div>
      </div>
      <p className="text-xs text-slate-500 text-center">© 2026 INTEGO NEWS. All rights reserved.</p>
    </div>
  </footer>
);

export default Footer;
