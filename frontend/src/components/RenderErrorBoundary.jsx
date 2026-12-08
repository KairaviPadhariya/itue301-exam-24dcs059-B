import React, { Component } from 'react';
import { AlertCircleIcon, RefreshIcon } from './Icons';

export default class RenderErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    console.error('MediSlot failed to render:', error);
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{ maxWidth: 540, margin: '64px auto', padding: '0 20px' }}>
          <div className="card-elevated" style={{ padding: 28, display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--danger-600)' }}>
              <AlertCircleIcon size={22} />
              <h1 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--navy-900)' }}>
                MediSlot could not load
              </h1>
            </div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
              {this.state.error.message || 'An unexpected rendering error occurred.'}
            </p>
            <div>
              <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
                <RefreshIcon size={16} />
                <span>Reload application</span>
              </button>
            </div>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
