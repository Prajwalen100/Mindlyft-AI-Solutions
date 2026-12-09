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

/** Fade out and remove the boot splash once React has painted the first screen. */
function dismissBootSplash() {
  const boot = document.getElementById('ml-boot');
  if (!boot) return;
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      boot.dataset.leaving = '1';
      window.setTimeout(() => boot.remove(), 450);
    });
  });
}

createRoot(document.getElementById('root')!).render(
  isAdminRoute ? (
    <CmsProvider>
      <AdminApp onNavigate={goTo} />
    </CmsProvider>
  ) : (
    <App />
  )
);

dismissBootSplash();
