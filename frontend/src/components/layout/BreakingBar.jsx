import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const BreakingBar = () => {
  const [breaking, setBreaking] = useState([]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    api.get('/admin/breaking/active')
      .then((res) => setBreaking(res.data.data || []))
      .catch(() => {});
  }, []);

  if (!visible || breaking.length === 0) return null;

  return (
    <div className="bg-red-600 text-white px-4 py-2 overflow-hidden">
      <div className="flex items-center gap-4 animate-marquee">
        {breaking.map((item) => (
          <Link
            key={item.id}
            to={`/article/${item.slug}`}
            className="text-sm font-medium hover:underline whitespace-nowrap mr-8"
          >
            🔥 {item.title}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default BreakingBar;
