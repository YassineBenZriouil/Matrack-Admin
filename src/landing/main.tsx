import { StrictMode } from 'react';
import type { Root } from 'react-dom/client';
import '../style/ybz-tokens.css';
import './style/mt-tokens.css';
import './styles.css';
import App from './App';

/** The landing page, served at /. main.tsx loads it, with its own styles. */
export function mountLanding(root: Root) {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
