import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider, Toast } from '@heliannuuthus/ui';
import App from './App';
import '@heliannuuthus/ui/styles.css';
import './styles/index.scss';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider appearance="light">
      <BrowserRouter>
        <App />
        <Toast />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
