import React from 'react';

export default function LoadingSpinner({ fullScreen, size = 36, text = 'Loading...' }) {
  if (fullScreen) {
    return (
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'100vh', gap:16, background:'var(--bg-primary)' }}>
        <div style={{ width:size, height:size, border:'3px solid var(--border)', borderTopColor:'var(--accent)', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
        <p className="loading-text">{text}</p>
      </div>
    );
  }
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:40, gap:12 }}>
      <div className="spinner" style={{ width:size, height:size }} />
      <span className="loading-text">{text}</span>
    </div>
  );
}
