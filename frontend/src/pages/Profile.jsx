import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-hot-toast';
import { User, Mail, Briefcase, Award, FileText, Loader, Save, Camera } from 'lucide-react';
import authApi from '../api/authApi';

const Profile = () => {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  // Fetch profile data
  const { data: profile, isLoading } = useQuery('profile', authApi.getProfile, {
    onSuccess: (data) => {
      // Pre-fill form when data loads
      if (!isEditing) {
        // setValue happens in useEffect or using defaultValues if component re-mounts
        // But for react-hook-form managed inputs, we can use reset()
        reset({
          fullName: data.fullName,
          bio: data.bio || '',
          affiliation: data.affiliation || '',
          expertiseField: data.expertiseField || ''
        });
      }
    }
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  // Update mutation
  const updateMutation = useMutation(authApi.updateProfile, {
    onSuccess: () => {
      toast.success('Profile updated successfully');
      queryClient.invalidateQueries('profile');
      setIsEditing(false);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    }
  });

  const onSubmit = (data) => {
    updateMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <Loader className="animate-spin h-8 w-8 text-primary" />
      </div>
    );
  }

  // Determine user role label and color
  const getRoleBadge = (role) => {
    switch(role) {
      case 'ROLE_ADMIN': return <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-semibold">Admin</span>;
      case 'ROLE_SUPER_ADMIN': return <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">Super Admin</span>;
      case 'ROLE_INTELLECTUAL': return <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">Intellectual</span>;
      case 'ROLE_USER': return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">Reader</span>;
      default: return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            My Profile
          </h2>
        </div>
        <div className="mt-4 flex md:mt-0 md:ml-4">
          {!isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="btn border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:ring-primary-500"
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        {/* Profile Header */}
        <div className="px-4 py-5 sm:px-6 bg-gray-50 flex items-center space-x-6">
          <div className="relative">
            {profile?.profilePic ? (
              <img src={profile.profilePic} alt={profile.fullName} className="h-24 w-24 rounded-full object-cover border-4 border-white shadow" />
            ) : (
              <div className="h-24 w-24 rounded-full bg-primary-600 flex items-center justify-center text-white text-3xl font-bold border-4 border-white shadow">
                {profile?.fullName?.charAt(0).toUpperCase()}
              </div>
            )}
            {isEditing && (
              <button className="absolute bottom-0 right-0 bg-white p-1.5 rounded-full shadow border border-gray-200 text-gray-500 hover:text-primary-600">
                <Camera className="h-5 w-5" />
              </button>
            )}
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">{profile?.fullName}</h3>
            <div className="flex items-center space-x-2 mt-1">
              <Mail className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-500">{profile?.email}</span>
            </div>
            <div className="mt-2">
              {getRoleBadge(profile?.role?.name)}
            </div>
          </div>
        </div>

        {/* Profile Details Form */}
        <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
          {isEditing ? (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                <div className="sm:col-span-3">
                  <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                    Full Name
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                      <input
                        type="text"
                        id="fullName"
                        className="input pl-10"
                        {...register('fullName', { required: 'Full Name is required' })}
                      />
                  </div>
                  {errors.fullName && (
                    <p className="mt-2 text-sm text-red-600">{errors.fullName.message}</p>
                  )}
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      value={profile?.email}
                      disabled
                      className="input pl-10 bg-gray-100 text-gray-500 cursor-not-allowed"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">Email cannot be changed</p>
                </div>

                <div className="sm:col-span-3">
                  <label htmlFor="affiliation" className="block text-sm font-medium text-gray-700">
                    Affiliation
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Briefcase className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="affiliation"
                      className="input pl-10"
                      {...register('affiliation')}
                    />
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <label htmlFor="expertiseField" className="block text-sm font-medium text-gray-700">
                    Field of Expertise
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Award className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="expertiseField"
                      className="input pl-10"
                      {...register('expertiseField')}
                    />
                  </div>
                </div>

                <div className="sm:col-span-6">
                  <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
                    Bio
                  </label>
                  <div className="mt-1">
                    <textarea
                      id="bio"
                      rows={4}
                      className="input"
                      {...register('bio')}
                    />
                  </div>
                  <p className="mt-2 text-sm text-gray-500">Brief description for your profile.</p>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="btn border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:ring-primary-500 shadow-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateMutation.isLoading}
                  className="btn-primary flex items-center shadow-sm"
                >
                  {updateMutation.isLoading ? (
                    <>
                      <Loader className="animate-spin -ml-1 mr-2 h-4 w-4" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="-ml-1 mr-2 h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500 flex items-center">
                  <Briefcase className="h-4 w-4 mr-2" /> Affiliation
                </dt>
                <dd className="mt-1 text-sm text-gray-900">{profile?.affiliation || 'Not specified'}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500 flex items-center">
                  <Award className="h-4 w-4 mr-2" /> Expertise
                </dt>
                <dd className="mt-1 text-sm text-gray-900">{profile?.expertiseField || 'Not specified'}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-gray-500 flex items-center">
                  <FileText className="h-4 w-4 mr-2" /> Bio
                </dt>
                <dd className="mt-1 text-sm text-gray-900 whitespace-pre-line">
                  {profile?.bio || 'No bio available.'}
                </dd>
              </div>
            </dl>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
