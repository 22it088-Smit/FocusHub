import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './app.jsx';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root element not found in index.html');
}

createRoot(container).render(<App />);