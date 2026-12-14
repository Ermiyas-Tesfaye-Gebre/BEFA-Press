import { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  FileText,
  Image as ImageIcon,
  Loader2,
  ExternalLink,
  Mail,
  Phone,
  Building2,
  BookOpen,
  Clock,
  ShieldCheck,
  AlertTriangle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import toast from 'react-hot-toast';
import userAdminApi from '../../api/userAdminApi';

const REJECTION_TEMPLATES = [
  {
    id: 'blurry',
    label: 'Blurry / Unreadable ID',
    message:
      'The uploaded National ID image or scan is too blurry or low-resolution to read your details clearly. Please upload a sharp, well-lit photo or PDF where all text and your portrait are legible.',
  },
  {
    id: 'cropped',
    label: 'Cropped / Incomplete Document',
    message:
      'Part of your National ID is cut off, cropped, or obscured. Please upload the complete document showing all four corners clearly.',
  },
  {
    id: 'expired',
    label: 'Expired / Invalid Document',
    message:
      'The submitted document appears expired or is not a valid government-issued National ID. Please upload a valid, unexpired National ID.',
  },
  {
    id: 'mismatch',
    label: 'Name / Identity Mismatch',
    message:
      'The full name on your BEFA Press profile does not match the name shown on the uploaded National ID. Please update your profile details or upload a matching ID.',
  },
  {
    id: 'corrupted',
    label: 'Unreadable / Unsupported File',
    message:
      'We could not verify the uploaded document cleanly. Please re-upload a clear JPG, PNG, WEBP, or PDF file (max 10 MB).',
  },
];

const ContributorReviewModal = ({ applicant, onClose, onReviewed }) => {
  const [docUrl, setDocUrl] = useState(null);
  const [docLoading, setDocLoading] = useState(false);
  const [docError, setDocError] = useState('');
  const [zoomed, setZoomed] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    let createdUrl = null;

    const loadDoc = async () => {
      if (!applicant?.hasNationalId) return;
      setDocLoading(true);
      setDocError('');
      try {
        const blob = await userAdminApi.fetchUserNationalIdBlob(applicant.id);
        if (!active) return;
        createdUrl = URL.createObjectURL(blob);
        setDocUrl(createdUrl);
      } catch (err) {
        if (!active) return;
        setDocError(err.response?.data?.message || 'Unable to load National ID document.');
      } finally {
        if (active) setDocLoading(false);
      }
    };

    loadDoc();
    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [applicant?.id, applicant?.hasNationalId]);

  if (!applicant) return null;

  const isPdf = applicant.nationalIdContentType === 'application/pdf';
  const vStatus = applicant.verificationStatus || (applicant.isVerified ? 'APPROVED' : 'PENDING_REVIEW');

  const handleApprove = async () => {
    setSubmitting(true);
    try {
      await userAdminApi.reviewIntellectual(applicant.id, 'APPROVE');
      toast.success(`Approved ${applicant.fullName}. Approval email sent.`);
      onReviewed();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve application');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) {
      toast.error('Please enter or select a clear rejection reason.');
      return;
    }
    setSubmitting(true);
    try {
      await userAdminApi.reviewIntellectual(applicant.id, 'REJECT', rejectReason.trim());
      toast.success(`Rejected ${applicant.fullName}. Rejection email sent with feedback.`);
      onReviewed();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject application');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between bg-neutral-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              {applicant.fullName?.charAt(0)?.toUpperCase() || 'C'}
            </div>
            <div>
              <h2 className="text-lg font-bold text-neutral-900">
                Contributor Identity Review — {applicant.fullName}
              </h2>
              <div className="flex items-center gap-2 text-xs text-neutral-500">
                <span>Submitted {applicant.createdAt ? new Date(applicant.createdAt).toLocaleString() : '—'}</span>
                {applicant.resubmittedAt && (
                  <span>• Resubmitted {new Date(applicant.resubmittedAt).toLocaleString()}</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                vStatus === 'APPROVED'
                  ? 'bg-green-100 text-green-800'
                  : vStatus === 'REJECTED'
                  ? 'bg-red-100 text-red-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {vStatus === 'APPROVED' ? 'Approved' : vStatus === 'REJECTED' ? 'Rejected' : 'Pending Review'}
            </span>
            <button onClick={onClose} className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-200">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Applicant Profile Details */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-500">Applicant Details</h3>

            <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-neutral-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-neutral-500">Email</p>
                  <p className="font-medium text-neutral-900 break-all">{applicant.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-neutral-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-neutral-500">Phone Number</p>
                  <p className="font-medium text-neutral-900">{applicant.phoneNumber || '—'}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Building2 className="w-4 h-4 text-neutral-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-neutral-500">Affiliation / Organization</p>
                  <p className="font-medium text-neutral-900">{applicant.affiliation || '—'}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <BookOpen className="w-4 h-4 text-neutral-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-neutral-500">Field of Expertise</p>
                  <p className="font-medium text-neutral-900">{applicant.expertiseField || '—'}</p>
                </div>
              </div>

              {applicant.bio && (
                <div className="pt-2 border-t border-neutral-200">
                  <p className="text-xs text-neutral-500 mb-1">Bio</p>
                  <p className="text-neutral-800 whitespace-pre-line">{applicant.bio}</p>
                </div>
              )}
            </div>

            {applicant.rejectionReason && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm">
                <p className="text-xs font-semibold uppercase text-red-700 flex items-center gap-1.5 mb-1">
                  <AlertTriangle className="w-4 h-4" /> Previous Rejection Note
                </p>
                <p className="text-red-900 whitespace-pre-line">{applicant.rejectionReason}</p>
              </div>
            )}

            {/* Reject Form */}
            {showRejectForm && (
              <form onSubmit={handleReject} className="bg-red-50/70 border border-red-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-red-900">Rejection Reason (Required)</h4>
                  <button
                    type="button"
                    onClick={() => setShowRejectForm(false)}
                    className="text-xs text-neutral-600 hover:text-neutral-900"
                  >
                    Cancel
                  </button>
                </div>

                <div>
                  <p className="text-xs text-neutral-600 mb-2">Quick template reasons (click to insert):</p>
                  <div className="flex flex-wrap gap-1.5">
                    {REJECTION_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setRejectReason(tpl.message)}
                        className="px-2.5 py-1 text-xs rounded-lg bg-white border border-red-200 text-red-800 hover:bg-red-100 font-medium transition-colors"
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  required
                  rows={4}
                  placeholder="Enter a clear reason explaining what the applicant needs to fix..."
                  className="w-full px-3 py-2 text-sm border border-red-300 rounded-xl bg-white focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />

                <button
                  type="submit"
                  disabled={submitting || !rejectReason.trim()}
                  className="w-full py-2.5 bg-red-600 text-white text-sm font-semibold rounded-xl hover:bg-red-700 disabled:opacity-50 inline-flex items-center justify-center gap-2"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                  Confirm Rejection &amp; Notify Applicant
                </button>
              </form>
            )}
          </div>

          {/* Right: Secure National ID Preview */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {isPdf ? <FileText className="w-4 h-4 text-blue-600" /> : <ImageIcon className="w-4 h-4 text-blue-600" />}
                <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-500">
                  Uploaded National ID
                </h3>
                {applicant.nationalIdStorageType && (
                  <span className="px-2 py-0.5 text-[11px] rounded bg-neutral-100 text-neutral-600 font-medium">
                    {applicant.nationalIdStorageType === 'cloudinary_private' ? 'Cloudinary Private' : 'Private Storage'}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {!isPdf && docUrl && (
                  <button
                    type="button"
                    onClick={() => setZoomed((z) => !z)}
                    className="px-2.5 py-1 text-xs rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-100 inline-flex items-center gap-1"
                  >
                    {zoomed ? <><ZoomOut className="w-3.5 h-3.5" /> Fit</> : <><ZoomIn className="w-3.5 h-3.5" /> Zoom</>}
                  </button>
                )}
                {docUrl && (
                  <a
                    href={docUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 text-xs rounded-lg border border-neutral-200 text-blue-700 hover:bg-blue-50 inline-flex items-center gap-1"
                  >
                    Open <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            <div className="flex-1 min-h-[360px] bg-neutral-100 border border-neutral-200 rounded-xl p-3 flex items-center justify-center overflow-auto">
              {!applicant.hasNationalId ? (
                <div className="text-center text-neutral-500 text-sm">
                  <Clock className="w-8 h-8 mx-auto mb-2 text-neutral-400" />
                  No National ID document on file (legacy account).
                </div>
              ) : docLoading ? (
                <div className="flex items-center gap-2 text-neutral-600 text-sm">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-600" /> Loading secure document...
                </div>
              ) : docError ? (
                <div className="text-center text-red-600 text-sm max-w-sm">
                  <AlertTriangle className="w-7 h-7 mx-auto mb-2" />
                  {docError}
                </div>
              ) : docUrl ? (
                isPdf ? (
                  <iframe
                    src={docUrl}
                    title="Applicant National ID PDF"
                    className="w-full h-[460px] rounded-lg bg-white border border-neutral-200"
                  />
                ) : (
                  <img
                    src={docUrl}
                    alt={`${applicant.fullName} National ID`}
                    className={`rounded-lg bg-white shadow transition-transform ${
                      zoomed ? 'max-w-none w-[150%] cursor-zoom-out' : 'max-h-[460px] w-auto object-contain cursor-zoom-in'
                    }`}
                    onClick={() => setZoomed((z) => !z)}
                  />
                )
              ) : null}
            </div>

            {applicant.nationalIdOriginalName && (
              <p className="text-xs text-neutral-500 mt-2">
                File: <span className="font-medium text-neutral-700">{applicant.nationalIdOriginalName}</span>
                {applicant.nationalIdUploadedAt && (
                  <> • Uploaded {new Date(applicant.nationalIdUploadedAt).toLocaleString()}</>
                )}
              </p>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-neutral-200 bg-neutral-50 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="px-4 py-2 rounded-xl border border-neutral-300 text-neutral-700 text-sm font-medium hover:bg-neutral-100"
          >
            Close
          </button>

          <div className="flex items-center gap-3">
            {!showRejectForm && (
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowRejectForm(true)}
                className="px-5 py-2.5 rounded-xl border border-red-300 bg-white text-red-700 text-sm font-semibold hover:bg-red-50 inline-flex items-center gap-2"
              >
                <XCircle className="w-4 h-4" /> Reject with Reason
              </button>
            )}
            <button
              type="button"
              disabled={submitting}
              onClick={handleApprove}
              className="px-5 py-2.5 rounded-xl bg-green-600 text-white text-sm font-semibold hover:bg-green-700 disabled:opacity-50 inline-flex items-center gap-2"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : vStatus === 'APPROVED' ? (
                <ShieldCheck className="w-4 h-4" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              {vStatus === 'APPROVED' ? 'Re-confirm Approval' : 'Approve Contributor'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContributorReviewModal;
