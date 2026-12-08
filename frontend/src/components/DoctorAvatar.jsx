import React, { useState } from 'react';
import { getDoctorImage, getInitials } from '../utils/doctorMedia';

export default function DoctorAvatar({ name = '', size = 64, className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = getDoctorImage(name);

  if (imgFailed || !src) {
    return (
      <div
        className={className}
        style={{
          width: size,
          height: size,
          borderRadius: 14,
          background: '#0f2942',
          color: '#ffffff',
          display: 'grid',
          placeItems: 'center',
          fontWeight: 700,
          fontSize: Math.max(14, Math.round(size * 0.34)),
          flexShrink: 0,
        }}
        aria-hidden="true"
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name ? `Portrait of ${name}` : 'Doctor portrait'}
      width={size}
      height={size}
      className={`doctor-avatar ${className}`}
      style={{ width: size, height: size }}
      onError={() => setImgFailed(true)}
    />
  );
}
