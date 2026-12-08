import React from 'react';
import { AlertCircleIcon, CheckCircleIcon, XIcon } from './Icons';

export default function NotificationBanner({ type = 'info', message, onClose }) {
  if (!message) return null;

  const isError = type === 'error';
  const isSuccess = type === 'success';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live="polite"
      className={`alert ${isError ? 'alert-error' : isSuccess ? 'alert-success' : 'alert-info'}`}
    >
      <span style={{ flexShrink: 0, marginTop: 1 }}>
        {isError ? <AlertCircleIcon size={18} /> : <CheckCircleIcon size={18} />}
      </span>
      <div style={{ flex: 1 }}>{message}</div>
      {onClose && (
        <button type="button" className="alert-close" onClick={onClose} aria-label="Dismiss notification">
          <XIcon size={16} />
        </button>
      )}
    </div>
  );
}
