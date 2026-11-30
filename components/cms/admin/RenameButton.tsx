'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { createPortal } from 'react-dom';
import { LoaderCircle, Pencil, X } from 'lucide-react';
import { renameAction } from '@/app/admin/actions';
import { MAX_NAME, MAX_NOTE } from '@/lib/cms/names';
import { useToast } from './Toast';

interface Props {
  page: string;
  section?: string;
  label: string;
  note?: string;
  originalLabel: string;
  originalNote?: string;
  className?: string;
}

export default function RenameButton({ page, section, label, note, originalLabel, originalNote, className = '' }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(label);
  const [description, setDescription] = useState(note ?? '');
  const [saving, start] = useTransition();
  const what = section ? 'section' : 'page';

  const show = () => {
    setName(label);
    setDescription(note ?? '');
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const save = () => {
    if (!name.trim()) return toast(`Give the ${what} a name.`, 'error');
    start(async () => {
      const res = await renameAction({ page, section, label: name, note: section ? description : undefined });
      if (!res.ok) return toast(res.error, 'error');
      setOpen(false);
      toast('Name saved');
      router.refresh();
    });
  };

  const reset = () => {
    setName(originalLabel);
    setDescription(originalNote ?? '');
  };

  return (
    <>
      <button
        type="button"
        className={`c-icon-btn c-rename ${className}`}
        onClick={show}
        aria-label={`Rename ${label}`}
        title={`Rename ${what}`}
      >
        <Pencil aria-hidden="true" />
      </button>
      {open &&
        createPortal(
          <>
            <div className="c-scrim" onClick={() => setOpen(false)} />
            <div className="c-dialog" role="dialog" aria-modal="true" aria-label={`Rename ${what}`}>
              <div className="c-dialog-head">
                <h4>Rename {what}</h4>
                <button type="button" className="c-icon-btn" onClick={() => setOpen(false)} aria-label="Close">
                  <X aria-hidden="true" />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  save();
                }}
              >
                <label className="c-dialog-field">
                  <span>Name</span>
                  <input className="c-input" value={name} maxLength={MAX_NAME} autoFocus onChange={(e) => setName(e.target.value)} />
                </label>
                {section && (
                  <label className="c-dialog-field">
                    <span>Description</span>
                    <textarea
                      className="c-input"
                      rows={3}
                      value={description}
                      maxLength={MAX_NOTE}
                      placeholder="Shown under the name in the CMS"
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </label>
                )}
                <p className="c-dialog-note">Only changes how it’s named in the CMS. The website stays the same.</p>
                <div className="c-dialog-actions">
                  <button type="button" className="c-btn plain" onClick={reset} disabled={saving}>
                    Use original
                  </button>
                  <span className="grow" />
                  <button type="button" className="c-btn" onClick={() => setOpen(false)} disabled={saving}>
                    Cancel
                  </button>
                  <button type="submit" className="c-btn primary" disabled={saving}>
                    {saving && <LoaderCircle className="c-spin" aria-hidden="true" />}
                    Save
                  </button>
                </div>
              </form>
            </div>
          </>,
          document.querySelector('.cms') ?? document.body,
        )}
    </>
  );
}
