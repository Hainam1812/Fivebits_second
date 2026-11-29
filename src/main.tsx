import { createRoot } from 'react-dom/client';
import App from './App.js';
import './index.css';
import './design-system.css';
import './styles/themes.css';
import { initThemeSync } from './theme/theme.js';

initThemeSync();

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(<App />);
}
