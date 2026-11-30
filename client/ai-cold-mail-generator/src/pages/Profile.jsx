
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/';

import {
    ArrowLeftIcon,
    UserCircleIcon,
    EnvelopeIcon,
    CalendarDaysIcon,
    ShieldCheckIcon,
    PencilSquareIcon,
    CheckIcon,
    XMarkIcon,
    ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';

const Profile = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const [profile, setProfile] = useState(null);
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    // Fetch Profile
    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);

            const response = await api.get('/auth/profile');

            if (response.data.success) {
                const userData = response.data.user;

                setProfile(userData);
                setName(userData.name || '');
            }

        } catch (error) {
            console.error('Profile Error:', error);

            toast.error(
                error.response?.data?.message ||
                'Unable to load profile'
            );
        } finally {
            setLoading(false);
        }
    };

    // Update Profile
    const handleUpdate = async (e) => {
        e.preventDefault();

        if (!name.trim()) {
            toast.error('Name cannot be empty');
            return;
        }

        try {
            setSaving(true);

            const response = await api.put('/auth/profile', {
                name: name.trim()
            });

            if (response.data.success) {
                const updatedUser = response.data.user;

                setProfile(updatedUser);

                // Keep localStorage and AuthContext in sync
                const storedUser = JSON.parse(
                    localStorage.getItem('userInfo') || '{}'
                );

                const updatedAuthUser = {
                    ...storedUser,
                    name: updatedUser.name
                };

                localStorage.setItem(
                    'userInfo',
                    JSON.stringify(updatedAuthUser)
                );

                // Update AuthContext without logging out
                // The refresh below is handled through profile state.

                setName(updatedUser.name);
                setEditing(false);

                toast.success('Profile updated successfully!');
            }

        } catch (error) {
            console.error('Update Profile Error:', error);

            toast.error(
                error.response?.data?.message ||
                'Unable to update profile'
            );
        } finally {
            setSaving(false);
        }
    };

    // Logout
    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully!');
        navigate('/login', { replace: true });
    };

    const formatDate = (date) => {
        if (!date) return 'Not available';

        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="mt-4 text-gray-500">
                        Loading profile...
                    </p>
                </div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <p className="text-gray-600 mb-4">
                    Unable to load profile.
                </p>
                <button
                    onClick={() => navigate('/dashboard')}
                    className="px-5 py-2 bg-indigo-600 text-white rounded-lg"
                >
                    Back to Dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

            <div className="max-w-4xl mx-auto">

                {/* Header */}
                <div className="flex items-center justify-between mb-8">

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="p-2 rounded-lg hover:bg-gray-200"
                        >
                            <ArrowLeftIcon className="w-5 h-5" />
                        </button>

                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                My Profile
                            </h1>
                            <p className="text-sm text-gray-500">
                                Manage your account information
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg border border-red-200 hover:bg-red-100"
                    >
                        <ArrowRightOnRectangleIcon className="w-5 h-5" />
                        Logout
                    </button>

                </div>

                {/* Profile Card */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

                    {/* Banner */}
                    <div className="h-36 bg-linear-to-r from-indigo-600 to-purple-600"></div>

                    <div className="px-6 pb-8">

                        {/* Avatar */}
                        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between -mt-12 gap-4">

                            <div className="w-24 h-24 rounded-full bg-white p-1 shadow-md">
                                <div className="w-full h-full rounded-full bg-indigo-100 flex items-center justify-center">
                                    <span className="text-3xl font-bold text-indigo-700">
                                        {profile.name?.charAt(0).toUpperCase()}
                                    </span>
                                </div>
                            </div>

                            {!editing && (
                                <button
                                    onClick={() => setEditing(true)}
                                    className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                                >
                                    <PencilSquareIcon className="w-5 h-5" />
                                    Edit Profile
                                </button>
                            )}

                        </div>

                        {/* Name and Email */}
                        <div className="mt-5">

                            <h2 className="text-2xl font-bold text-gray-900">
                                {profile.name}
                            </h2>

                            <p className="text-gray-500 mt-1">
                                {profile.email}
                            </p>

                            <span className="inline-flex items-center gap-1 mt-3 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-semibold">
                                <ShieldCheckIcon className="w-4 h-4" />
                                {profile.isVerified ? 'Verified Account' : 'Not Verified'}
                            </span>

                        </div>

                        {/* Edit Form */}
                        {editing && (
                            <form
                                onSubmit={handleUpdate}
                                className="mt-8 p-5 bg-gray-50 border border-gray-200 rounded-xl"
                            >
                                <h3 className="font-semibold text-gray-900 mb-4">
                                    Edit Your Name
                                </h3>

                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="Enter your name"
                                    required
                                />

                                <div className="flex gap-3 mt-5">

                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                                    >
                                        <CheckIcon className="w-5 h-5" />
                                        {saving ? 'Saving...' : 'Save Changes'}
                                    </button>

                                    <button
                                        type="button"
                                        disabled={saving}
                                        onClick={() => {
                                            setName(profile.name);
                                            setEditing(false);
                                        }}
                                        className="flex items-center gap-2 px-5 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-100"
                                    >
                                        <XMarkIcon className="w-5 h-5" />
                                        Cancel
                                    </button>

                                </div>
                            </form>
                        )}

                        {/* Account Information */}
                        <div className="mt-8 border-t border-gray-200 pt-6">

                            <h3 className="text-lg font-bold text-gray-900 mb-5">
                                Account Information
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                                <div className="p-4 bg-gray-50 rounded-xl">
                                    <div className="flex items-center gap-2 text-gray-500 mb-2">
                                        <UserCircleIcon className="w-5 h-5" />
                                        <span className="text-sm">
                                            Full Name
                                        </span>
                                    </div>
                                    <p className="font-semibold text-gray-900">
                                        {profile.name}
                                    </p>
                                </div>

                                <div className="p-4 bg-gray-50 rounded-xl">
                                    <div className="flex items-center gap-2 text-gray-500 mb-2">
                                        <EnvelopeIcon className="w-5 h-5" />
                                        <span className="text-sm">
                                            Email Address
                                        </span>
                                    </div>
                                    <p className="font-semibold text-gray-900 break-all">
                                        {profile.email}
                                    </p>
                                </div>

                                <div className="p-4 bg-gray-50 rounded-xl">
                                    <div className="flex items-center gap-2 text-gray-500 mb-2">
                                        <ShieldCheckIcon className="w-5 h-5" />
                                        <span className="text-sm">
                                            Account Status
                                        </span>
                                    </div>
                                    <p className="font-semibold text-green-600">
                                        {profile.isVerified ? 'Verified' : 'Pending'}
                                    </p>
                                </div>

                                <div className="p-4 bg-gray-50 rounded-xl">
                                    <div className="flex items-center gap-2 text-gray-500 mb-2">
                                        <CalendarDaysIcon className="w-5 h-5" />
                                        <span className="text-sm">
                                            Joined On
                                        </span>
                                    </div>
                                    <p className="font-semibold text-gray-900">
                                        {formatDate(profile.createdAt)}
                                    </p>
                                </div>

                            </div>
                        </div>

                    </div>
                </div>

                <div className="text-center text-sm text-gray-400 mt-6">
                    MailGen AI - Manage your account securely.
                </div>

            </div>
        </div>
    );
};

export default Profile;
