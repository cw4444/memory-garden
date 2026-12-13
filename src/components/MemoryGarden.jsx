import React, { useState, useRef, useEffect } from 'react';
import { Camera, Plus, Heart, Trash2, Calendar } from 'lucide-react';

import { loadMemories, saveMemory, deleteMemory } from '../memories';

const PLACEHOLDER_THUMBNAILS = {
  acorn: `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" fill="%23a8d5a3"/><circle cx="150" cy="120" r="40" fill="%238fbc8f"/><ellipse cx="150" cy="180" rx="20" ry="30" fill="%23654321"/><text x="150" y="250" text-anchor="middle" fill="%232d5016" font-size="20">🌰</text></svg>`,
  rain: `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" fill="%23b6d7ff"/><path d="M50 50 Q100 80 150 50 T250 50" stroke="%236bb6ff" stroke-width="3" fill="none"/><circle cx="80" cy="100" r="2" fill="%234a90e2"/><circle cx="120" cy="150" r="2" fill="%234a90e2"/><circle cx="200" cy="120" r="2" fill="%234a90e2"/><text x="150" y="250" text-anchor="middle" fill="%232c5aa0" font-size="18">☔</text></svg>`,
  new: `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" fill="%23ffd1dc"/><circle cx="150" cy="150" r="80" fill="%23ffb6c1"/><text x="150" y="160" text-anchor="middle" fill="%23d63384" font-size="24">✨</text></svg>`,
};

const INITIAL_MEMORIES = [
  {
    id: 1,
    date: '2025-06-27',
    caption: 'Found the most perfect acorn today! Sometimes the smallest treasures bring the biggest smiles 🌰',
    type: 'image',
    thumbnail: PLACEHOLDER_THUMBNAILS.acorn,
  },
  {
    id: 2,
    date: '2025-06-26',
    caption: 'Rainy day magic - watched droplets race down the window while drinking tea',
    type: 'image',
    thumbnail: PLACEHOLDER_THUMBNAILS.rain,
  },
];

function formatDate(dateStr) {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function Media({ file, thumbnail, className }) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!file) return;
    const src = URL.createObjectURL(file);
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  }, [file]);

  if (file && !url) return null;
  if (file?.type.startsWith('video/')) {
    return <video controls playsInline preload="metadata" src={url} className={className} />;
  }
  return <img src={url ?? thumbnail} alt={file?.name ?? ''} className={className} />;
}

function MemoryCard({ memory, timeline, onDelete }) {
  return (
    <article className="overflow-hidden rounded-2xl bg-white/80 shadow-md border border-white">
      <div className={timeline ? 'sm:flex sm:items-center' : ''}>
        <Media {...memory} className={timeline
          ? 'w-full sm:w-60 h-48 object-contain bg-emerald-50'
          : 'w-full aspect-square object-contain bg-emerald-50'} />
        <div className="flex-1 min-w-0 p-4">
          <div className="flex items-center justify-between text-sm text-emerald-800 mb-2">
            <span className="flex items-center gap-2">
              <Calendar size={15} />{formatDate(memory.date)}
            </span>
            {onDelete ? (
              <button className="p-2 rounded-lg hover:bg-red-50 hover:text-red-800"
                aria-label="Delete memory" onClick={() => onDelete(memory.id)}>
                <Trash2 size={16} />
              </button>
            ) : <span>Example</span>}
          </div>
          <p className="text-gray-700 whitespace-pre-wrap break-words">{memory.caption}</p>
        </div>
      </div>
    </article>
  );
}

function AddMemoryModal({ onClose, onSave }) {
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);
  const dialog = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function handleSave() {
    if (!caption.trim() || saving) return;
    setSaving(true);
    setError('');
    const now = new Date();
    const date = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    try {
      await onSave({
        date: date.toISOString().slice(0, 10),
        caption: caption.trim(),
        file,
        thumbnail: file ? null : PLACEHOLDER_THUMBNAILS.new,
      });
    } catch {
      setSaving(false);
      setError('Memory wasn’t saved. Check browser storage or try a smaller file.');
    }
  }

  return (
    <dialog ref={dialog} aria-label="Add memory" onCancel={event => {
      event.preventDefault();
      if (!saving) onClose();
    }} className="rounded-3xl w-full max-w-md shadow-2xl backdrop:bg-black/30">
      <fieldset disabled={saving} className="p-6 min-w-0">
        <h3 className="text-xl font-semibold text-emerald-800 mb-6 text-center">
          Capture Today's Magic ✨
        </h3>

        <div className="space-y-4">
          <div className="flex flex-col items-center gap-3 mb-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center space-x-2 px-4 py-3 bg-emerald-100 hover:bg-emerald-200 rounded-xl text-emerald-700 transition-colors"
            >
              <Camera className="w-5 h-5" />
              <span>Add Photo / Video</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              className="hidden"
              onChange={event => {
                const next = event.target.files[0];
                if (!next) return;
                if (!/^(image|video)\//.test(next.type)) {
                  setError('Choose a photo or video.');
                  return;
                }
                setError('');
                setFile(next);
              }}
            />
            {file && (
              <>
                <Media file={file} className="w-full max-h-48 rounded-xl object-contain" />
                <button className="text-sm text-emerald-800" onClick={() => {
                  setFile(null);
                  fileInputRef.current.value = '';
                }}>Remove attachment</button>
              </>
            )}
          </div>

          {error && <p role="alert" className="text-red-800">{error}</p>}
          <textarea aria-label="Caption"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="What made this moment special? ✨"
            className="w-full p-4 border-2 border-emerald-200 rounded-xl focus:border-emerald-400 focus:outline-none bg-white/80 backdrop-blur-sm resize-none h-24 placeholder-emerald-400"
          />

          <div className="flex space-x-3 pt-2">
            <button
              onClick={onClose}
              className="flex-1 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl transition-colors"
            >
              Maybe Later
            </button>
            <button
              disabled={!caption.trim() || saving} onClick={handleSave}
              className="flex-1 py-3 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl transition-all duration-200 shadow-lg"
            >
              {saving ? 'Saving…' : 'Save Memory'}
            </button>
          </div>
        </div>
      </fieldset>
    </dialog>
  );
}

export default function MemoryGarden() {
  const [memories, setMemories] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [currentView, setCurrentView] = useState('grid');

  useEffect(() => {
    let active = true;
    loadMemories().then(rows => {
      if (!active) return;
      setMemories(rows);
      setStatus('ready');
    }).catch(() => {
      if (active) setStatus('failed');
    });
    return () => { active = false; };
  }, []);

  async function handleSaveMemory(memory) {
    const id = await saveMemory(memory);
    setMemories(prev => [{ ...memory, id }, ...prev]);
    setError('');
    setShowAddForm(false);
  }

  async function handleDelete(id) {
    if (!window.confirm('Permanently delete this memory and its attachment?')) return;
    try {
      await deleteMemory(id);
      setMemories(prev => prev.filter(item => item.id !== id));
      setError('');
    } catch {
      setError('Could not delete that memory. Try again.');
    }
  }

  const examples = memories.length === 0;
  const timeline = currentView === 'timeline';

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-sky-50 to-amber-50">
      {/* Decorative background dots */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-2 h-2 bg-emerald-300 rounded-full opacity-60 animate-pulse" />
        <div className="absolute top-40 right-20 w-1 h-1 bg-sky-400 rounded-full opacity-40 animate-bounce" />
        <div
          className="absolute bottom-32 left-1/4 w-3 h-3 bg-amber-200 rounded-full opacity-50 animate-pulse"
          style={{ animationDelay: '1s' }}
        />
      </div>

      {/* Header */}
      <div className="relative z-10 p-6 bg-white/20 backdrop-blur-sm border-b border-white/30">
        <div className="max-w-4xl mx-auto flex flex-wrap gap-4 items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center shadow-lg">
              <Heart className="w-5 h-5 text-white" fill="currentColor" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-emerald-800">Memory Garden</h1>
              <p className="text-sm text-emerald-600">Your daily moments, treasured ✨</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setCurrentView(currentView === 'grid' ? 'timeline' : 'grid')}
              className="px-4 py-2 bg-white/40 hover:bg-white/60 rounded-full text-emerald-700 text-sm font-medium transition-all duration-200 backdrop-blur-sm border border-white/30"
            >
              {currentView === 'grid' ? '📅 Timeline' : '⊞ Grid'}
            </button>
            <button
              disabled={status !== 'ready'} onClick={() => setShowAddForm(true)}
              className="px-6 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-full font-medium transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Memory</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        {showAddForm && (
          <AddMemoryModal onClose={() => setShowAddForm(false)} onSave={handleSaveMemory} />
        )}

        {error && <p role="alert" className="text-red-800">{error}</p>}
        {status === 'loading' && <p>Opening your garden…</p>}
        {status === 'failed' && (
          <p role="alert">Couldn’t open your garden. Check browser storage permissions and reload.</p>
        )}
        {status === 'ready' && (
          <>
            <p className="text-sm text-emerald-900 mb-5">
              {examples && 'These examples disappear when you add your first memory. '}
              Memories stay in this browser at this address. Clearing site data removes them.
            </p>
            <div className={timeline ? 'space-y-6' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'}>
              {(examples ? INITIAL_MEMORIES : memories).map(memory => (
                <MemoryCard key={memory.id} memory={memory} timeline={timeline}
                  onDelete={examples ? null : handleDelete} />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="h-20" />
    </div>
  );
}
