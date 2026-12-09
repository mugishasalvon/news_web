import { Outlet } from 'react-router-dom';
import TopNav from '../components/layout/TopNav';
import Footer from '../components/layout/Footer';
import BreakingBar from '../components/layout/BreakingBar';
import CategoryNav from '../components/layout/CategoryNav';

const PublicLayout = () => {
  return (
    <div className="layout-shell min-h-screen min-w-0 flex flex-col">
      <TopNav />
      <BreakingBar />
      <CategoryNav />
      <main
        className="public-copy-protected flex-1"
        onCopy={(event) => {
          if (!event.target.closest('input, textarea, [contenteditable="true"]')) {
            event.preventDefault();
          }
        }}
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default PublicLayout;
