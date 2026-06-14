'use client';

import { useEffect, useState } from 'react';
import {
  Key,
  Plus,
  Copy,
  Trash2,
  Check,
  Clock,
  Eye,
  EyeOff,
} from 'lucide-react';
import { toast } from 'sonner';

interface KeyItem {
  id: string;
  name: string;
  key: string;
  expirationHours: number | null;
  usedAt: string | null;
  isActive: boolean;
  createdAt: string;
}

export default function KeysPage() {
  const [keys, setKeys] = useState<KeyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyExpiration, setNewKeyExpiration] = useState('24');
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    fetchKeys();
  }, []);

  const fetchKeys = async () => {
    try {
      const res = await fetch('/api/keys');
      if (res.ok) {
        const data = await res.json();
        setKeys(data);
      }
    } catch (error) {
      console.error('Error fetching keys:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;

    try {
      const res = await fetch('/api/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newKeyName,
          expirationHours: newKeyExpiration === 'none' ? null : parseInt(newKeyExpiration),
        }),
      });

      if (res.ok) {
        toast.success('Key created successfully');
        setNewKeyName('');
        setShowCreate(false);
        fetchKeys();
      }
    } catch (error) {
      toast.error('Failed to create key');
    }
  };

  const handleDeleteKey = async (id: string) => {
    if (!confirm('Are you sure you want to delete this key?')) return;

    try {
      const res = await fetch(`/api/keys/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Key deleted');
        fetchKeys();
      }
    } catch (error) {
      toast.error('Failed to delete key');
    }
  };

  const handleToggleKey = async (id: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/keys/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !currentStatus }),
      });
      if (res.ok) {
        fetchKeys();
      }
    } catch (error) {
      toast.error('Failed to update key');
    }
  };

  const copyToClipboard = async (key: string, id: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKey(id);
      toast.success('Key copied to clipboard');
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      toast.error('Failed to copy key');
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">API Keys</h1>
          <p className="text-muted-foreground">
            Manage single-use keys for AI agent uploads
          </p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Create Key
        </button>
      </div>

      {showCreate && (
        <div className="rounded-lg border bg-card p-6">
          <h3 className="text-lg font-medium mb-4">Create New Key</h3>
          <form onSubmit={handleCreateKey} className="space-y-4">
            <div>
              <label className="text-sm font-medium">Key Name</label>
              <input
                type="text"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                placeholder="e.g., Android APK Upload"
                className="mt-1 block w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium">
                File Expiration (after upload)
              </label>
              <select
                value={newKeyExpiration}
                onChange={(e) => setNewKeyExpiration(e.target.value)}
                className="mt-1 block w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="none">No expiration</option>
                <option value="1">1 hour</option>
                <option value="6">6 hours</option>
                <option value="12">12 hours</option>
                <option value="24">24 hours</option>
                <option value="48">48 hours</option>
                <option value="72">72 hours</option>
                <option value="168">7 days</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Create Key
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {keys.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
          <Key className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No keys yet</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Create a key to let AI agents upload files
          </p>
        </div>
      ) : (
        <div className="rounded-lg border">
          <div className="divide-y">
            {keys.map((keyItem) => (
              <div
                key={keyItem.id}
                className="flex items-center justify-between p-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-medium">{keyItem.name}</h4>
                    {keyItem.usedAt && (
                      <span className="inline-flex items-center rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800">
                        Used
                      </span>
                    )}
                    {!keyItem.isActive && !keyItem.usedAt && (
                      <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
                        Disabled
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <code className="rounded bg-muted px-2 py-0.5 text-xs">
                      {showKey[keyItem.id]
                        ? keyItem.key
                        : `${keyItem.key.slice(0, 8)}...${keyItem.key.slice(-8)}`}
                    </code>
                    <button
                      onClick={() =>
                        setShowKey((prev) => ({
                          ...prev,
                          [keyItem.id]: !prev[keyItem.id],
                        }))
                      }
                      className="text-muted-foreground hover:text-foreground"
                    >
                      {showKey[keyItem.id] ? (
                        <EyeOff className="h-3 w-3" />
                      ) : (
                        <Eye className="h-3 w-3" />
                      )}
                    </button>
                    <button
                      onClick={() =>
                        copyToClipboard(keyItem.key, keyItem.id)
                      }
                      className="text-muted-foreground hover:text-foreground"
                    >
                      {copiedKey === keyItem.id ? (
                        <Check className="h-3 w-3 text-green-500" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {keyItem.expirationHours
                        ? `Files expire after ${keyItem.expirationHours}h`
                        : 'No expiration'}
                    </span>
                    {keyItem.usedAt && (
                      <span>
                        Used on{' '}
                        {new Date(keyItem.usedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  {!keyItem.usedAt && (
                    <button
                      onClick={() =>
                        handleToggleKey(
                          keyItem.id,
                          keyItem.isActive
                        )
                      }
                      className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                        keyItem.isActive
                          ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                          : 'bg-green-100 text-green-800 hover:bg-green-200'
                      }`}
                    >
                      {keyItem.isActive ? 'Disable' : 'Enable'}
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteKey(keyItem.id)}
                    className="rounded-md p-2 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
