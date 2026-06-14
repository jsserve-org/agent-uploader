'use client';

import { useEffect, useState } from 'react';
import {
  FileText,
  Plus,
  Copy,
  Trash2,
  Check,
  Key,
} from 'lucide-react';
import { toast } from 'sonner';

interface Prompt {
  id: string;
  name: string;
  content: string;
  keyId: string | null;
  isActive: boolean;
  createdAt: string;
}

interface KeyItem {
  id: string;
  name: string;
  key: string;
  expirationHours: number | null;
  usedAt: string | null;
  isActive: boolean;
}

export default function PromptsPage() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [keys, setKeys] = useState<KeyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newPromptName, setNewPromptName] = useState('');
  const [newPromptContent, setNewPromptContent] = useState('');
  const [newPromptKeyId, setNewPromptKeyId] = useState('');
  const [copiedPrompt, setCopiedPrompt] = useState<string | null>(null);

  useEffect(() => {
    fetchPrompts();
    fetchKeys();
  }, []);

  const fetchPrompts = async () => {
    try {
      const res = await fetch('/api/prompts');
      if (res.ok) {
        const data = await res.json();
        setPrompts(data);
      }
    } catch (error) {
      console.error('Error fetching prompts:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchKeys = async () => {
    try {
      const res = await fetch('/api/keys');
      if (res.ok) {
        const data = await res.json();
        setKeys(data);
      }
    } catch (error) {
      console.error('Error fetching keys:', error);
    }
  };

  const handleCreatePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPromptName.trim() || !newPromptContent.trim()) return;

    try {
      const res = await fetch('/api/prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newPromptName,
          content: newPromptContent,
          keyId: newPromptKeyId || null,
        }),
      });

      if (res.ok) {
        toast.success('Prompt created successfully');
        setNewPromptName('');
        setNewPromptContent('');
        setNewPromptKeyId('');
        setShowCreate(false);
        fetchPrompts();
      }
    } catch (error) {
      toast.error('Failed to create prompt');
    }
  };

  const handleDeletePrompt = async (id: string) => {
    if (!confirm('Are you sure you want to delete this prompt?')) return;

    try {
      const res = await fetch(`/api/prompts/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Prompt deleted');
        fetchPrompts();
      }
    } catch (error) {
      toast.error('Failed to delete prompt');
    }
  };

  const getFullPrompt = (prompt: Prompt) => {
    const key = keys.find((k) => k.id === prompt.keyId);
    if (!key) return prompt.content;

    const apiUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/api/upload`;
    return prompt.content
      .replace(/\{\{API_URL\}\}/g, apiUrl)
      .replace(/\{\{UPLOAD_KEY\}\}/g, key.key)
      .replace(/\{\{FILE_EXPIRATION\}\}/g, key.expirationHours ? `${key.expirationHours} hours` : 'never');
  };

  const copyToClipboard = async (content: string, id: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedPrompt(id);
      toast.success('Prompt copied to clipboard');
      setTimeout(() => setCopiedPrompt(null), 2000);
    } catch {
      toast.error('Failed to copy prompt');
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
          <h1 className="text-3xl font-bold tracking-tight">Prompts</h1>
          <p className="text-muted-foreground">
            Create prompts with single-use keys for AI agents
          </p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Create Prompt
        </button>
      </div>

      {showCreate && (
        <div className="rounded-lg border bg-card p-6">
          <h3 className="text-lg font-medium mb-4">Create New Prompt</h3>
          <form onSubmit={handleCreatePrompt} className="space-y-4">
            <div>
              <label className="text-sm font-medium">Prompt Name</label>
              <input
                type="text"
                value={newPromptName}
                onChange={(e) => setNewPromptName(e.target.value)}
                placeholder="e.g., APK Upload Task"
                className="mt-1 block w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium">Content</label>
              <textarea
                value={newPromptContent}
                onChange={(e) => setNewPromptContent(e.target.value)}
                placeholder="e.g., Upload the APK file to {{API_URL}} using key {{UPLOAD_KEY}}. The file will be available for {{FILE_EXPIRATION}}."
                rows={4}
                className="mt-1 block w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary resize-none"
                required
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Use {'{{API_URL}}'}, {'{{UPLOAD_KEY}}'}, and {'{{FILE_EXPIRATION}}'} as placeholders
              </p>
            </div>
            <div>
              <label className="text-sm font-medium">Associated Key</label>
              <select
                value={newPromptKeyId}
                onChange={(e) => setNewPromptKeyId(e.target.value)}
                className="mt-1 block w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select a key...</option>
                {keys
                  .filter((k) => k.isActive && !k.usedAt)
                  .map((key) => (
                    <option key={key.id} value={key.id}>
                      {key.name} ({key.expirationHours}h expiration)
                    </option>
                  ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Create Prompt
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

      {prompts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No prompts yet</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Create a prompt with variables for AI agents
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {prompts.map((prompt) => {
            const fullPrompt = getFullPrompt(prompt);
            return (
              <div
                key={prompt.id}
                className="rounded-lg border bg-card p-4 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-medium">{prompt.name}</h4>
                      {prompt.keyId && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                          <Key className="h-3 w-3" />
                          Has Key
                        </span>
                      )}
                    </div>
                    <pre className="mt-2 rounded-md bg-muted p-3 text-xs overflow-x-auto whitespace-pre-wrap break-all">
                      {fullPrompt}
                    </pre>
                    <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                      <span>
                        Created{' '}
                        {new Date(prompt.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() =>
                        copyToClipboard(fullPrompt, prompt.id)
                      }
                      className="rounded-md p-2 text-muted-foreground hover:bg-accent"
                      title="Copy full prompt"
                    >
                      {copiedPrompt === prompt.id ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDeletePrompt(prompt.id)}
                      className="rounded-md p-2 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
