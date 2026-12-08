import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

const bootSplash = document.getElementById('app-boot-splash');
if (bootSplash) {
  window.requestAnimationFrame(() => {
    window.setTimeout(() => {
      bootSplash.classList.add('is-hidden');
      window.setTimeout(() => bootSplash.remove(), 350);
    }, 280);
  });
}
