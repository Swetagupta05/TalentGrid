import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import api, { extractErrorMessage } from '../../api/client';
import { Modal } from '../../components/Modal';

const INITIAL_FORM = {
  title: '',
  company: '',
  location: '',
  employmentType: 'Full-Time',
  status: 'OPEN',
  description: '',
  requirements: '',
};

export function JobFormModal({ open, onClose, job, onSaved }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isEditing = Boolean(job);

  useEffect(() => {
    if (job) {
      setForm({
        title: job.title || '',
        company: job.company || '',
        location: job.location || '',
        employmentType: job.employmentType || 'Full-Time',
        status: job.status || 'OPEN',
        description: job.description || '',
        requirements: job.requirements || '',
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setError('');
  }, [job, open]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = isEditing
        ? await api.patch(`/jobs/${job.id}`, form)
        : await api.post('/jobs', form);
      onSaved(response.data.data.job, isEditing);
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to save job posting.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Job Posting' : 'Publish New Job'}
      subtitle={
        isEditing
          ? 'Update role specifications or requisition status.'
          : 'Create a new opportunity visible to TalentGrid candidates.'
      }
      maxWidth="max-w-2xl"
    >
      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Job Title
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={form.title}
              onChange={handleChange('title')}
              placeholder="e.g. Staff Backend Engineer"
              className="tg-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Company / Team
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={form.company}
              onChange={handleChange('company')}
              placeholder="e.g. TalentGrid Core"
              className="tg-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Location
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={form.location}
              onChange={handleChange('location')}
              placeholder="e.g. Remote / New York, NY"
              className="tg-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Type
              </label>
              <select
                value={form.employmentType}
                onChange={handleChange('employmentType')}
                className="tg-input"
              >
                <option value="Full-Time">Full-Time</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Status
              </label>
              <select
                value={form.status}
                onChange={handleChange('status')}
                className="tg-input"
              >
                <option value="OPEN">OPEN</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Role Description
          </label>
          <textarea
            rows={4}
            required
            minLength={20}
            value={form.description}
            onChange={handleChange('description')}
            placeholder="Describe responsibilities, team impact, and day-to-day scope..."
            className="tg-input"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Requirements (one per line)
          </label>
          <textarea
            rows={4}
            required
            minLength={10}
            value={form.requirements}
            onChange={handleChange('requirements')}
            placeholder="4+ years experience with Node.js and PostgreSQL&#10;Strong communication and architectural thinking"
            className="tg-input"
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-warm-200 pt-4">
          <button type="button" onClick={onClose} className="tg-btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="tg-btn-accent">
            <Save className="h-4 w-4" />
            {submitting
              ? 'Saving...'
              : isEditing
                ? 'Save Changes'
                : 'Publish Job'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
