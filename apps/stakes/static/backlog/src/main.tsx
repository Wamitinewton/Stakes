import React from 'react';
import ReactDOM from 'react-dom/client';
import { view } from '@forge/bridge';
import App from './App';
import './index.css';

void view.theme.enable();
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
