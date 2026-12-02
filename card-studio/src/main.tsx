import {createRoot} from 'react-dom/client';
import './index.css';

const isAdminRoute = /^\/card-studio\/admin\/?$/.test(window.location.pathname);
const root = createRoot(document.getElementById('root')!);
if (isAdminRoute) {
  document.body.classList.add('nimantran-admin');
  root.render(<div className="grid h-screen place-items-center bg-[#0b0809] text-sm text-amber-100/70">Opening Nimantran Studio…</div>);
  import('./components/AdminPanel').then(({ AdminPanel }) => root.render(<AdminPanel />));
} else {
  import('./App.tsx').then(({ default: App }) => root.render(<App />));
}
