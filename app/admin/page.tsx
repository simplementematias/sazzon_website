'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface StoreConfig {
  isBlocked: boolean;
  openDate: Date | null;
  sharedPassword?: string;
}

interface EmailSubmission {
  id: string;
  email: string;
  createdAt: any;
  notified: boolean;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [config, setConfig] = useState<StoreConfig | null>(null);
  const [emails, setEmails] = useState<EmailSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPassword, setNewPassword] = useState('');
  const [updating, setUpdating] = useState(false);
  const [passwordToSend, setPasswordToSend] = useState('');
  const [sending, setSending] = useState(false);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [emailsError, setEmailsError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setEmailsError(null);
    try {
      const [configRes, emailsRes] = await Promise.all([
        fetch('/api/admin/config', { credentials: 'include' }),
        fetch('/api/admin/emails', { credentials: 'include' }),
      ]);

      if (configRes.ok) {
        const configData = await configRes.json();
        setConfig(configData);
      }

      if (emailsRes.ok) {
        const emailsData = await emailsRes.json();
        setEmails(Array.isArray(emailsData) ? emailsData : []);
      } else {
        setEmails([]);
        setEmailsError('Could not load email list. Try refreshing.');
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setEmailsError('Could not load email list. Try refreshing.');
      setEmails([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleStoreState = async () => {
    if (!config) return;

    setUpdating(true);
    try {
      const response = await fetch('/api/store-state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isBlocked: !config.isBlocked,
        }),
        credentials: 'include',
      });

      if (response.ok) {
        setConfig({ ...config, isBlocked: !config.isBlocked });
      } else {
        const data = await response.json().catch(() => ({}));
        alert(data.message || 'Failed to update store state. Make sure you are logged in as admin.');
      }
    } catch (error) {
      console.error('Error updating store state:', error);
      alert('Failed to update store state. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  const updatePassword = async () => {
    if (!newPassword.trim()) return;

    setUpdating(true);
    try {
      const response = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sharedPassword: newPassword.trim(),
        }),
        credentials: 'include',
      });

      if (response.ok) {
        setNewPassword('');
        alert('Password updated successfully!');
      }
    } catch (error) {
      console.error('Error updating password:', error);
      alert('Failed to update password');
    } finally {
      setUpdating(false);
    }
  };

  const sendPasswordToAll = async () => {
    if (!passwordToSend.trim()) {
      alert('Enter the password to send first.');
      return;
    }
    setSending(true);
    try {
      const response = await fetch('/api/admin/send-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordToSend.trim() }),
        credentials: 'include',
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        alert(data.message || 'Done.');
        loadData();
      } else {
        alert(data.message || 'Failed to send.');
      }
    } catch (error) {
      console.error('Error sending password:', error);
      alert('Failed to send password.');
    } finally {
      setSending(false);
    }
  };

  const sendPasswordToOne = async (emailId: string) => {
    if (!passwordToSend.trim()) {
      alert('Enter the password to send above first.');
      return;
    }
    setSendingId(emailId);
    try {
      const response = await fetch('/api/admin/send-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordToSend.trim(), emailId }),
        credentials: 'include',
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        alert(data.message || 'Sent.');
        loadData();
      } else {
        alert(data.message || 'Failed to send.');
      }
    } catch (error) {
      console.error('Error sending password:', error);
      alert('Failed to send.');
    } finally {
      setSendingId(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-gray-900">
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 text-gray-900">
      <h2 className="text-3xl font-bold mb-8">Dashboard</h2>

      {/* Store State — only admins can change this; visitors see email or password form based on this */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="text-xl font-semibold mb-2">Store State (Admin only)</h3>
        <p className="text-gray-600 text-sm mb-4">
          When <strong>Blocked</strong>, visitors see the email signup form. When <strong>Open</strong>, they see the password form, then the product catalog.
        </p>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-gray-600">
              Store is currently: <span className="font-bold">{config?.isBlocked ? 'BLOCKED' : 'OPEN'}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-orange-500 hover:text-orange-600"
            >
              View store as visitor →
            </a>
            <button
              onClick={toggleStoreState}
              disabled={updating}
              className={`px-6 py-2 rounded font-semibold transition-colors ${
                config?.isBlocked
                  ? 'bg-orange-500 text-white hover:bg-orange-600'
                  : 'bg-gray-500 text-white hover:bg-gray-600'
              } disabled:opacity-50`}
            >
              {config?.isBlocked ? 'Open Store' : 'Block Store'}
            </button>
          </div>
        </div>

        {/* Password Update — this is the password visitors will use to access the store */}
        <div className="mt-6 pt-6 border-t">
          <h4 className="font-semibold mb-2">Update Shared Password</h4>
          <p className="text-gray-600 text-sm mb-2">Set the password that visitors must enter to access the store. They will not see it until you send it from the section below.</p>
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="admin-new-password" className="sr-only">New shared password</label>
            <input
              id="admin-new-password"
              type="text"
              autoComplete="off"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password for visitors"
              className="min-w-[220px] px-4 py-2 border border-gray-300 rounded bg-white text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
            <button
              type="button"
              onClick={updatePassword}
              disabled={!newPassword.trim() || updating}
              className="px-6 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 disabled:opacity-50"
            >
              {updating ? 'Updating…' : 'Update'}
            </button>
          </div>
        </div>
      </div>

      {/* Email Submissions — saved from landing form; send password when you want */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-xl font-semibold mb-2">
          Email addresses to send the password to ({emails.length})
        </h3>
        <p className="text-gray-600 text-sm mb-4">
          These are the emails collected from the landing page. Enter the store password below, then send it to all or to each address.
        </p>
        {emailsError && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded text-amber-800 text-sm">
            {emailsError}{' '}
            <button type="button" onClick={loadData} className="underline font-medium">Retry</button>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3 mb-4 p-3 bg-gray-50 rounded">
          <label htmlFor="admin-password-to-send" className="font-medium text-sm">Password to send:</label>
          <input
            id="admin-password-to-send"
            type="text"
            autoComplete="off"
            value={passwordToSend}
            onChange={(e) => setPasswordToSend(e.target.value)}
            placeholder="Same password you set above"
            className="min-w-[180px] px-3 py-2 border border-gray-300 rounded text-sm bg-white text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          <button
            type="button"
            onClick={sendPasswordToAll}
            disabled={sending || !passwordToSend.trim() || !emails.some((e) => !e.notified)}
            className="px-4 py-2 bg-orange-500 text-white rounded text-sm hover:bg-orange-600 disabled:opacity-50"
          >
            {sending ? 'Sending…' : 'Send to all not notified'}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-200">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Notified</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {emails.length === 0 && !emailsError ? (
                <tr>
                  <td colSpan={4} className="py-8 px-4 text-gray-500 text-center">
                    No email submissions yet. Emails will appear here when visitors submit the form on the landing page.
                  </td>
                </tr>
              ) : emails.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 px-4 text-gray-500 text-center">
                    No emails to show. Fix the error above and retry.
                  </td>
                </tr>
              ) : (
                emails.map((row) => (
                  <tr key={row.id} className="border-b">
                    <td className="py-2 px-4 text-gray-900 font-medium">{row.email}</td>
                    <td className="py-2 px-4">
                      {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="py-2 px-4">
                      {row.notified ? (
                        <span className="text-green-500">✓</span>
                      ) : (
                        <span className="text-gray-400">✗</span>
                      )}
                    </td>
                    <td className="py-2 px-4">
                      {!row.notified && (
                        <button
                          onClick={() => sendPasswordToOne(row.id)}
                          disabled={sending || sendingId !== null || !passwordToSend.trim()}
                          className="text-sm text-orange-500 hover:text-orange-600 disabled:opacity-50"
                        >
                          {sendingId === row.id ? 'Sending…' : 'Send password'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
