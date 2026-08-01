'use client';

interface ConfirmModalProps {
  isOpen: boolean;
  title?: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
}

export default function ConfirmModal({
  isOpen,
  title = 'Are you sure?',
  message,
  onConfirm,
  onCancel,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  danger = false
}: ConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(10, 37, 64, 0.4)',
      backdropFilter: 'blur(6px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10000,
    }}>
      <div style={{
        background: 'var(--glass-bg)',
        backdropFilter: 'var(--glass-blur)',
        borderRadius: '16px',
        padding: '28px 24px',
        border: '1px solid var(--glass-border)',
        boxShadow: 'var(--glass-shadow)',
        width: '90%',
        maxWidth: '420px',
        textAlign: 'center',
      }}>
        {danger && (
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            background: 'rgba(239, 68, 68, 0.12)',
            color: '#EF4444',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px'
          }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          </div>
        )}
        <h3 style={{
          fontFamily: "'Newsreader', serif",
          fontSize: '21px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          marginBottom: '10px',
          marginTop: 0,
        }}>
          {title}
        </h3>
        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '14.5px',
          lineHeight: '1.5',
          marginBottom: '24px',
          marginTop: 0,
        }}>
          {message}
        </p>
        <div style={{
          display: 'flex',
          gap: '10px',
          justifyContent: 'center'
        }}>
          <button 
            type="button"
            onClick={onCancel} 
            style={{
              padding: '10px 18px',
              fontSize: '13.5px',
              fontWeight: 500,
              borderRadius: '8px',
              border: '1px solid var(--line)',
              background: 'transparent',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              transition: 'background 0.2s',
            }}
          >
            {cancelText}
          </button>
          <button 
            type="button"
            onClick={onConfirm} 
            style={{ 
              padding: '10px 18px', 
              fontSize: '13.5px', 
              fontWeight: 500,
              borderRadius: '8px',
              background: danger ? '#EF4444' : 'var(--blue)',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
              boxShadow: danger ? '0 4px 12px rgba(239, 68, 68, 0.2)' : '0 4px 12px rgba(59, 130, 246, 0.2)',
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
