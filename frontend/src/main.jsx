import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  tg.setHeaderColor('#F7E4E8');
  tg.setBackgroundColor('#F7E4E8');
}

createRoot(document.getElementById('root')).render(<App />);