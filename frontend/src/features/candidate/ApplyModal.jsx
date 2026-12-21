import { useState } from 'react';
import { Send } from 'lucide-react';
import api, { extractErrorMessage } from '../../api/client';
import { Modal } from '../../components/Modal';

export function ApplyModal({ open, onClose, job, onApplied }) {
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!job) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await api.post('/applications', {
        jobId: job.id,
        coverNote,
      });
      setCoverNote('');
      onApplied(response.data.data.application);
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to submit your application.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Apply for ${job.title}`}
      subtitle={`${job.company} • ${job.location}`}
    >
      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="cover-note"
              className="text-xs font-semibold uppercase tracking-wider text-ink-muted"
            >
              Cover Note
            </label>
            <span className="font-mono text-xs text-ink-subtle">
              {coverNote.trim().length} / 3000 chars (min 20)
            </span>
          </div>
          <textarea
            id="cover-note"
            rows={6}
            required
            minLength={20}
            maxLength={3000}
            value={coverNote}
            onChange={(e) => setCoverNote(e.target.value)}
            placeholder="Highlight your relevant experience, key projects, and why this role at TalentGrid or its partner team excites you..."
            className="tg-input resize-y"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-warm-200 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="tg-btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || coverNote.trim().length < 20}
            className="tg-btn-accent"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit Application'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
