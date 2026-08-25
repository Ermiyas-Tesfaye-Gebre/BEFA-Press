import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import AdRender from '../ads/AdRender';

const Layout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50">
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      {/* Footer Banner Ad */}
      <div className="max-w-7xl mx-auto px-4 py-6 w-full">
        <AdRender zone="FOOTER_BANNER" />
      </div>
      <Footer />
    </div>
  );
};

export default Layout;
