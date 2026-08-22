import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
//wexaai
createRoot(document.getElementById('root')).render(
  <StrictMode><App /></StrictMode>,
);
