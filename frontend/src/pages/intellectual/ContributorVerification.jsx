import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Clock,
  AlertTriangle,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  Loader2,
  Send,
  PenSquare,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';
import authApi from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';
import NationalIdUploadField from '../../components/auth/NationalIdUploadField';

const ContributorVerification = () => {
  const { refreshProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [statusData, setStatusData] = useState(null);
  const [docPreviewUrl, setDocPreviewUrl] = useState(null);
  const [docLoading, setDocLoading] = useState(false);

  // Resubmission form state
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    affiliation: '',
    expertiseField: '',
    bio: '',
  });
  const [nationalIdDoc, setNationalIdDoc] = useState(null);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadVerificationData = async () => {
    setLoading(true);
    try {
      const data = await authApi.getVerificationStatus();
      setStatusData(data);
      setFormData({
        fullName: data.fullName || '',
        phoneNumber: data.phoneNumber || '',
        affiliation: data.affiliation || '',
        expertiseField: data.expertiseField || '',
        bio: data.bio || '',
      });

      if (data.hasNationalId) {
        setDocLoading(true);
        try {
          const blob = await authApi.fetchOwnNationalIdBlob();
          setDocPreviewUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return URL.createObjectURL(blob);
          });
        } catch (err) {
          console.error('Could not load existing National ID preview', err);
        } finally {
          setDocLoading(false);
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load verification status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVerificationData();
    return () => {
      setDocPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleResubmit = async (e) => {
    e.preventDefault();
    if (!nationalIdDoc?.publicId) {
      toast.error('Please upload your updated National ID document before resubmitting.');
      return;
    }

    setSubmitting(true);
    try {
      await authApi.resubmitVerification({
        ...formData,
        nationalIdPublicId: nationalIdDoc.publicId,
        nationalIdResourceType: nationalIdDoc.resourceType,
        nationalIdFormat: nationalIdDoc.format,
        nationalIdContentType: nationalIdDoc.contentType,
        nationalIdOriginalName: nationalIdDoc.originalName,
        nationalIdStorageType: nationalIdDoc.storageType,
      });
      await refreshProfile();
      setNationalIdDoc(null);
      toast.success('Updated details and National ID submitted for review!');
      await loadVerificationData();
    } catch (error) {
      toast.error(error.response?.data?.message || error.response?.data?.error || 'Resubmission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-700" />
      </div>
    );
  }

  const verificationStatus = statusData?.verificationStatus || 'PENDING_REVIEW';
  const isApproved = verificationStatus === 'APPROVED' && statusData?.isVerified;
  const isRejected = verificationStatus === 'REJECTED';
  const isPdf = statusData?.nationalIdContentType === 'application/pdf';

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-bold text-neutral-900">Contributor Verification</h1>
        <p className="text-neutral-600 mt-1">
          Track your National ID review status or update your identity details if requested by an administrator.
        </p>
      </div>

      {/* Status Card */}
      {isApproved && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-6 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-green-100 text-green-700 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-green-900">Identity Verified & Approved</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-200 text-green-900">
                  Approved
                </span>
              </div>
              <p className="text-green-800 text-sm mt-1">
                Your contributor account is active. You can now write and submit opinion articles and chat with editors.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  to="/my-opinions/create"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-green-700 text-white text-sm font-semibold rounded-lg hover:bg-green-800"
                >
                  <PenSquare className="w-4 h-4" /> Write New Opinion
                </Link>
                <Link
                  to="/my-opinions"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-green-300 text-green-900 text-sm font-medium rounded-lg hover:bg-green-100"
                >
                  View My Opinions
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {!isApproved && !isRejected && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-amber-900">Application Pending Review</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-200 text-amber-900">
                  Pending Review
                </span>
              </div>
              <p className="text-amber-800 text-sm mt-1">
                We have received your National ID document and profile details. Our editorial administrators are reviewing your verification. You will receive an email once approved or if any corrections are needed.
              </p>
              {statusData?.resubmittedAt && (
                <p className="text-xs text-amber-700 mt-2">
                  Last resubmitted: {new Date(statusData.resubmittedAt).toLocaleString()}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {isRejected && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-700 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-red-900">Action Required: Verification Rejected</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-200 text-red-900">
                  Rejected
                </span>
              </div>
              <div className="mt-3 p-4 bg-white border border-red-200 rounded-xl">
                <p className="text-xs font-semibold uppercase tracking-wide text-red-700 mb-1">
                  Administrator Feedback
                </p>
                <p className="text-sm text-neutral-900 whitespace-pre-line">
                  {statusData?.rejectionReason || 'Your submitted document could not be verified. Please upload a clearer National ID and update your details.'}
                </p>
                {statusData?.reviewedAt && (
                  <p className="text-xs text-neutral-500 mt-2">
                    Reviewed on {new Date(statusData.reviewedAt).toLocaleString()}
                  </p>
                )}
              </div>
              <p className="text-sm text-red-800 mt-3">
                Update your details below and upload a valid National ID (JPG, PNG, WEBP, or PDF) to return your application to the Pending Review queue.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Resubmission Form (shown when Rejected) */}
      {isRejected && (
        <form onSubmit={handleResubmit} className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6 space-y-5 mb-6">
          <h3 className="text-lg font-bold text-neutral-900">Update Identity Details &amp; Re-upload National ID</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">Full Name *</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
                minLength={2}
                className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">Phone Number *</label>
              <input
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                required
                className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">Affiliation / Organization</label>
              <input
                type="text"
                name="affiliation"
                value={formData.affiliation}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">Field of Expertise</label>
              <input
                type="text"
                name="expertiseField"
                value={formData.expertiseField}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Short Bio</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows={3}
              className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          <NationalIdUploadField
            label="Upload New National ID Document"
            uploadedDocument={nationalIdDoc}
            onUploadComplete={setNationalIdDoc}
            onClear={() => setNationalIdDoc(null)}
            onUploadingChange={setIsUploadingDoc}
          />

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={submitting || isUploadingDoc || !nationalIdDoc?.publicId}
              className="px-6 py-3 bg-blue-900 text-white font-semibold rounded-xl hover:bg-blue-800 disabled:opacity-50 inline-flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Resubmitting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Resubmit for Review
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Current Submitted Summary + National ID Preview */}
      <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-neutral-900">Submitted Verification Record</h3>
          {statusData?.nationalIdUploadedAt && (
            <span className="text-xs text-neutral-500">
              Uploaded {new Date(statusData.nationalIdUploadedAt).toLocaleString()}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-neutral-500 text-xs">Full Name</p>
            <p className="font-medium text-neutral-900">{statusData?.fullName}</p>
          </div>
          <div>
            <p className="text-neutral-500 text-xs">Email</p>
            <p className="font-medium text-neutral-900">{statusData?.email}</p>
          </div>
          <div>
            <p className="text-neutral-500 text-xs">Phone Number</p>
            <p className="font-medium text-neutral-900">{statusData?.phoneNumber || '—'}</p>
          </div>
          <div>
            <p className="text-neutral-500 text-xs">Affiliation</p>
            <p className="font-medium text-neutral-900">{statusData?.affiliation || '—'}</p>
          </div>
          <div>
            <p className="text-neutral-500 text-xs">Field of Expertise</p>
            <p className="font-medium text-neutral-900">{statusData?.expertiseField || '—'}</p>
          </div>
          <div>
            <p className="text-neutral-500 text-xs">Uploaded Document</p>
            <p className="font-medium text-neutral-900 inline-flex items-center gap-1.5">
              {isPdf ? <FileText className="w-4 h-4 text-blue-600" /> : <ImageIcon className="w-4 h-4 text-blue-600" />}
              {statusData?.nationalIdOriginalName || 'On file'}
            </p>
          </div>
        </div>

        {statusData?.hasNationalId && (
          <div className="border-t border-neutral-200 pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-neutral-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-green-600" /> Private National ID Preview
              </span>
              {docPreviewUrl && (
                <a
                  href={docPreviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-blue-600 hover:underline inline-flex items-center gap-1"
                >
                  Open in new tab <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            {docLoading ? (
              <div className="h-48 flex items-center justify-center bg-neutral-50 rounded-xl border border-neutral-200">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              </div>
            ) : docPreviewUrl ? (
              <div className="bg-neutral-50 rounded-xl border border-neutral-200 p-3 flex justify-center">
                {isPdf ? (
                  <iframe
                    src={docPreviewUrl}
                    title="Submitted National ID PDF"
                    className="w-full h-80 rounded-lg bg-white"
                  />
                ) : (
                  <img
                    src={docPreviewUrl}
                    alt="Submitted National ID"
                    className="max-h-80 w-auto rounded-lg object-contain bg-white"
                  />
                )}
              </div>
            ) : (
              <p className="text-xs text-neutral-500">Preview unavailable.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ContributorVerification;
