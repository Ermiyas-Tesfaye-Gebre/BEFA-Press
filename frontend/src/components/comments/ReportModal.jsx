import { useState } from 'react';
import { X, AlertTriangle, Loader2 } from 'lucide-react';

const REPORT_REASONS = [
  { value: 'INSULT', label: 'Insult / Slur', labelAm: 'ስድብ' },
  { value: 'HATE_SPEECH', label: 'Hate Speech', labelAm: 'ጥላቻ' },
  { value: 'THREAT', label: 'Threat / Harassment', labelAm: 'ዛቻ' },
  { value: 'MOCKERY', label: 'Mockery / Belittling', labelAm: 'ማጣጣል' },
  { value: 'AD_HOMINEM', label: 'Personal Attack', labelAm: 'ስብዕና ማጉደፍ' },
  { value: 'OFF_TOPIC', label: 'Off-Topic / Derailing', labelAm: 'ከአውድ ውጪ' },
  { value: 'OTHER', label: 'Other', labelAm: 'ሌላ' },
];

const ReportModal = ({ isOpen, onClose, onSubmit, commentId }) => {
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason) return;

    setLoading(true);
    try {
      await onSubmit(commentId, { reason, description });
      onClose();
      setReason('');
      setDescription('');
    } catch (error) {
      console.error('Failed to submit report', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 bg-red-50">
          <div className="flex items-center gap-2 text-red-700">
            <AlertTriangle className="w-5 h-5" />
            <h2 className="text-lg font-bold">Report Comment</h2>
          </div>
          <button onClick={onClose} className="text-neutral-500 hover:text-neutral-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Why are you reporting this comment?
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              className="w-full rounded-md border-neutral-300 shadow-sm focus:border-red-500 focus:ring-red-500"
            >
              <option value="">-- Select a reason --</option>
              {REPORT_REASONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label} ({r.labelAm})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Additional details (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Provide more context..."
              className="w-full rounded-md border-neutral-300 shadow-sm focus:border-red-500 focus:ring-red-500"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-neutral-700 bg-neutral-100 rounded-md hover:bg-neutral-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!reason || loading}
              className="flex-1 flex justify-center items-center gap-2 px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-50 transition-colors"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportModal;
