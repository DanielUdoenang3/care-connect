'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

export default function PageLoader() {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Start fading out after a short delay — works reliably on all pages
    const fadeTimer = setTimeout(() => setFadeOut(true), 300);
    const removeTimer = setTimeout(() => setVisible(false), 900);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'var(--paper)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      opacity: fadeOut ? 0 : 1,
      transition: 'opacity 0.6s cubic-bezier(0.25, 1, 0.5, 1)',
      pointerEvents: fadeOut ? 'none' : 'all',
    }}>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes pulseLogo {
          0% { transform: scale(0.95); opacity: 0.8; }
          50% { transform: scale(1.03); opacity: 1; }
          100% { transform: scale(0.95); opacity: 0.8; }
        }
        @keyframes rotateSpinner {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}} />
      
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
        <div style={{ position: 'relative', width: '80px', height: '80px', animation: 'pulseLogo 2s infinite ease-in-out' }}>
          <Image src="/careconnect-removebg-preview.png" alt="CareConnect" fill sizes="80px" priority style={{ objectFit: 'contain' }} />
        </div>
        <div style={{ fontFamily: "'Newsreader', serif", fontSize: '24px', fontWeight: 600, color: 'var(--navy)', letterSpacing: '-0.01em' }}>
          CareConnect
        </div>
        <div style={{ width: '28px', height: '28px', borderRadius: '50%', border: '2px solid var(--line)', borderTopColor: 'var(--blue)', animation: 'rotateSpinner 0.8s infinite linear', marginTop: '8px' }} />
      </div>
    </div>
  );
}

