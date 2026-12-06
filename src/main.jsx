import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { profile } from './data.js';
import '@fontsource-variable/archivo/standard.css';
import '@fontsource-variable/inter';
import '@fontsource/caveat/600.css';
import './styles.css';

createRoot(document.getElementById('root')).render(<App />);

// Privacy-friendly visit stats (GoatCounter) — only loads once you add your code in data.js
if (profile.goatcounter) {
  const sc = document.createElement('script');
  sc.async = true; sc.src = 'https://gc.zgo.at/count.js';
  sc.dataset.goatcounter = `https://${profile.goatcounter}.goatcounter.com/count`;
  document.body.appendChild(sc);
}
