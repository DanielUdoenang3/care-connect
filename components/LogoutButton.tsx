'use client';

import { useRouter } from 'next/navigation';

interface LogoutButtonProps {
  style?: React.CSSProperties;
}

export default function LogoutButton({ style }: LogoutButtonProps) {
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      style={{
        background: 'transparent', border: '1px solid var(--line)', borderRadius: '7px',
        padding: '8px 16px', fontSize: '13.5px', color: 'var(--slate)', cursor: 'pointer',
        fontFamily: 'inherit', transition: 'all 0.2s ease',
        ...style,
      }}
    >
      Sign out
    </button>
  );
}
