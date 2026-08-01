'use client';

import { useState } from 'react';

interface ProfileSettingsProps {
  initialUser: {
    email: string;
    firstName: string;
    lastName: string;
    displayName: string;
    username: string;
    role?: string;
    accountType: 'STAFF' | 'PATIENT';
  };
}

export default function ProfileSettingsForm({ initialUser }: ProfileSettingsProps) {
  const [user, setUser] = useState(initialUser);
  const [displayName, setDisplayName] = useState(initialUser.displayName);
  const [email, setEmail] = useState(initialUser.email);
  
  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Status state
  const [savingAccount, setSavingAccount] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [accountFeedback, setAccountFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [passwordFeedback, setPasswordFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Format workspace badge text
  const workspaceLabel = user.accountType === 'STAFF' 
    ? `${user.role ? user.role.charAt(0) + user.role.slice(1).toLowerCase() : 'Staff'} workspace`
    : 'Patient workspace';

  const signedInRole = user.accountType === 'STAFF'
    ? (user.role ? user.role.toLowerCase() : 'staff member')
    : 'patient';

  async function handleSaveAccount(e: React.FormEvent) {
    e.preventDefault();
    setSavingAccount(true);
    setAccountFeedback(null);

    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'UPDATE_ACCOUNT',
          email,
          displayName,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update account');

      setUser(prev => ({
        ...prev,
        email: data.user.email,
        displayName: data.user.displayName,
        username: data.user.username,
      }));
      setAccountFeedback({ type: 'success', message: 'Account details updated successfully.' });
    } catch (err: any) {
      setAccountFeedback({ type: 'error', message: err.message || 'An error occurred.' });
    } finally {
      setSavingAccount(false);
    }
  }

  async function handleSavePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordFeedback(null);

    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ type: 'error', message: 'New passwords do not match.' });
      return;
    }

    if (newPassword.length < 6) {
      setPasswordFeedback({ type: 'error', message: 'Password must be at least 6 characters long.' });
      return;
    }

    setSavingPassword(true);

    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'UPDATE_PASSWORD',
          currentPassword,
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update password');

      setPasswordFeedback({ type: 'success', message: 'Password updated successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPasswordFeedback({ type: 'error', message: err.message || 'An error occurred.' });
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div style={{ maxWidth: '1080px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ fontSize: '13px', color: 'var(--slate-light)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span>CareConnect</span>
          <span>›</span>
          <span style={{ color: 'var(--navy)', fontWeight: 500 }}>Profile</span>
        </div>
        <h1 style={{ fontFamily: "'Newsreader', serif", fontSize: '34px', fontWeight: 600, color: 'var(--navy)', marginBottom: '6px' }}>
          Profile & settings
        </h1>
        <p style={{ color: 'var(--slate)', fontSize: '15px', marginBottom: '14px' }}>
          Manage your account details and security.
        </p>

        {/* Workspace Pill */}
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '4px 14px',
          borderRadius: '20px',
          background: 'rgba(79, 168, 222, 0.12)',
          color: 'var(--blue)',
          border: '1px solid rgba(79, 168, 222, 0.25)',
          fontSize: '13px',
          fontWeight: 600,
        }}>
          {workspaceLabel}
        </span>
      </div>

      {/* Grid Container */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        gap: '24px',
        alignItems: 'start'
      }}>
        
        {/* Card 1: Account Details */}
        <div style={{
          background: 'var(--white)',
          border: '1px solid var(--line)',
          borderRadius: '16px',
          padding: '28px',
          boxShadow: 'var(--shadow)',
        }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--navy)', marginBottom: '4px' }}>
            Account details
          </h2>
          <p style={{ fontSize: '13.5px', color: 'var(--slate-light)', marginBottom: '24px' }}>
            Signed in as {signedInRole}
          </p>

          {accountFeedback && (
            <div style={{
              padding: '10px 14px',
              borderRadius: '8px',
              marginBottom: '20px',
              fontSize: '13.5px',
              background: accountFeedback.type === 'success' ? '#ECFDF5' : '#FEF2F2',
              color: accountFeedback.type === 'success' ? '#065F46' : '#991B1B',
              border: `1px solid ${accountFeedback.type === 'success' ? '#A7F3D0' : '#FECACA'}`,
            }}>
              {accountFeedback.message}
            </div>
          )}

          <form onSubmit={handleSaveAccount} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Username (Disabled / Readonly) */}
            <div>
              <label style={{ display: 'block', fontSize: '13.5px', fontWeight: 600, color: 'var(--navy)', marginBottom: '8px' }}>
                Username
              </label>
              <input
                type="text"
                value={user.username}
                disabled
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: '1px solid var(--line)',
                  background: 'var(--paper-deep)',
                  color: 'var(--slate)',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  cursor: 'not-allowed',
                }}
              />
              <span style={{ display: 'block', fontSize: '12px', color: 'var(--slate-light)', marginTop: '6px' }}>
                Usernames cannot be changed.
              </span>
            </div>

            {/* Display Name */}
            <div>
              <label style={{ display: 'block', fontSize: '13.5px', fontWeight: 600, color: 'var(--navy)', marginBottom: '8px' }}>
                Display name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: '1px solid var(--line)',
                  background: 'var(--white)',
                  color: 'var(--navy)',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                }}
              />
            </div>

            {/* Email Address */}
            <div>
              <label style={{ display: 'block', fontSize: '13.5px', fontWeight: 600, color: 'var(--navy)', marginBottom: '8px' }}>
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: '1px solid var(--line)',
                  background: 'var(--white)',
                  color: 'var(--navy)',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                }}
              />
            </div>

            {/* Save Button */}
            <div style={{ marginTop: '4px' }}>
              <button
                type="submit"
                disabled={savingAccount}
                className="btn btn-primary"
                style={{
                  padding: '10px 22px',
                  fontSize: '14px',
                  borderRadius: '8px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: savingAccount ? 'wait' : 'pointer',
                }}
              >
                {savingAccount ? (
                  <>
                    <svg style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeOpacity="0.25"></circle>
                      <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving changes…
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
                    Save changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Card 2: Security */}
        <div style={{
          background: 'var(--white)',
          border: '1px solid var(--line)',
          borderRadius: '16px',
          padding: '28px',
          boxShadow: 'var(--shadow)',
        }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--navy)', marginBottom: '4px' }}>
            Security
          </h2>
          <p style={{ fontSize: '13.5px', color: 'var(--slate-light)', marginBottom: '24px' }}>
            Change your account password
          </p>

          {passwordFeedback && (
            <div style={{
              padding: '10px 14px',
              borderRadius: '8px',
              marginBottom: '20px',
              fontSize: '13.5px',
              background: passwordFeedback.type === 'success' ? '#ECFDF5' : '#FEF2F2',
              color: passwordFeedback.type === 'success' ? '#065F46' : '#991B1B',
              border: `1px solid ${passwordFeedback.type === 'success' ? '#A7F3D0' : '#FECACA'}`,
            }}>
              {passwordFeedback.message}
            </div>
          )}

          <form onSubmit={handleSavePassword} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Current Password */}
            <div>
              <label style={{ display: 'block', fontSize: '13.5px', fontWeight: 600, color: 'var(--navy)', marginBottom: '8px' }}>
                Current password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: '1px solid var(--line)',
                  background: 'var(--white)',
                  color: 'var(--navy)',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            {/* New Password */}
            <div>
              <label style={{ display: 'block', fontSize: '13.5px', fontWeight: 600, color: 'var(--navy)', marginBottom: '8px' }}>
                New password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: '1px solid var(--line)',
                  background: 'var(--white)',
                  color: 'var(--navy)',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label style={{ display: 'block', fontSize: '13.5px', fontWeight: 600, color: 'var(--navy)', marginBottom: '8px' }}>
                Confirm password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: '1px solid var(--line)',
                  background: 'var(--white)',
                  color: 'var(--navy)',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            {/* Update Password Button */}
            <div style={{ marginTop: '4px' }}>
              <button
                type="submit"
                disabled={savingPassword}
                style={{
                  padding: '10px 22px',
                  fontSize: '14px',
                  fontWeight: 500,
                  borderRadius: '8px',
                  border: '1px solid var(--line)',
                  background: 'var(--paper)',
                  color: 'var(--navy)',
                  cursor: savingPassword ? 'wait' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.2s ease',
                }}
              >
                {savingPassword ? (
                  <>
                    <svg style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeOpacity="0.25"></circle>
                      <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Updating password…
                  </>
                ) : (
                  'Update password'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
