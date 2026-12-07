import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
    <h1 className="text-9xl font-bold text-gray-200">404</h1>
    <h2 className="text-2xl font-bold text-slate-900 mt-4 mb-2">Page not found</h2>
    <p className="text-gray-600 mb-8">The page you're looking for doesn't exist.</p>
    <Link to="/" className="px-6 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition">
      Go to Home
    </Link>
  </div>
);

export default NotFound;
