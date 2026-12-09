import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { AdminApp } from './admin/AdminApp';
import { CmsProvider } from './context/CmsContext';
import 'lenis/dist/lenis.css';
import './index.css';

// The admin panel lives at /admin; every other address shows the website as before.
const isAdminRoute = window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/');

const goTo = (path: string) => {
  window.location.assign(path);
};

createRoot(document.getElementById('root')!).render(
  isAdminRoute ? (
    <CmsProvider>
      <AdminApp onNavigate={goTo} />
    </CmsProvider>
  ) : (
    <App />
  )
);
