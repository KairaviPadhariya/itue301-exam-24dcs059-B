import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import RenderErrorBoundary from './components/RenderErrorBoundary.jsx';
import './styles/theme.css';

const root = document.getElementById('root');

if (root) {
  ReactDOM.createRoot(root).render(
    <RenderErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </RenderErrorBoundary>
  );
} else {
  document.body.textContent = 'MediSlot could not start: the #root element is missing from index.html.';
}
