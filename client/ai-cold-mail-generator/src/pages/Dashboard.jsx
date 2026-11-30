
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext.jsx';

import {
    ClipboardDocumentIcon,
    CheckIcon,
    ChevronDownIcon,
    ChevronUpIcon,
    SparklesIcon,
    EnvelopeIcon,
    ChatBubbleLeftRightIcon,
    PaperAirplaneIcon,
    ArrowRightOnRectangleIcon,
    ClockIcon,
    UserCircleIcon
} from '@heroicons/react/24/outline';

const Dashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const [prompt, setPrompt] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [copied, setCopied] = useState('');

    const [expanded, setExpanded] = useState({
        subject: true,
        email: true,
        linkedin: true,
        followup: true
    });

    // Logout functionality
    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully!');
        navigate('/login', { replace: true });
    };

    // Generate AI Email
    const handleGenerate = async (e) => {
        e.preventDefault();

        if (!prompt.trim()) {
            toast.error('Please enter a prompt');
            return;
        }

        setLoading(true);
        setResult(null);

        try {
            const response = await api.post('/ai/generate-email', {
                prompt
            });

            const generatedData = response.data?.data;

            if (!response.data?.success || !generatedData) {
                throw new Error(
                    response.data?.message || 'Invalid AI response'
                );
            }

            const formattedResult = {
                subject: generatedData.subject || '',
                emailBody: generatedData.emailBody || '',
                linkedInDM: generatedData.linkedInDM || '',
                followUpEmail: generatedData.followUpEmail || ''
            };

            if (
                !formattedResult.subject ||
                !formattedResult.emailBody ||
                !formattedResult.linkedInDM ||
                !formattedResult.followUpEmail
            ) {
                throw new Error('Some AI generated fields are missing');
            }

            setResult(formattedResult);
            toast.success('Successfully generated!');

        } catch (error) {
            console.error('AI Generation Error:', error);

            toast.error(
                error.response?.data?.message ||
                error.message ||
                'Failed to generate. Please try again.'
            );

        } finally {
            setLoading(false);
        }
    };

    // Copy generated content
    const copyToClipboard = async (text, type) => {
        if (!text) {
            toast.error('Nothing to copy!');
            return;
        }

        try {
            await navigator.clipboard.writeText(text);
            setCopied(type);
            toast.success('Copied to clipboard!');

            setTimeout(() => setCopied(''), 2000);

        } catch {
            toast.error('Unable to copy text');
        }
    };

    // Expand / Collapse sections
    const toggleSection = (type) => {
        setExpanded(prev => ({
            ...prev,
            [type]: !prev[type]
        }));
    };

    // Result Card Component
    const ResultCard = ({ title, content, type, icon: Icon }) => (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm mb-5 overflow-hidden hover:shadow-md transition-shadow">

            <div className="flex items-center justify-between p-5">

                <button
                    type="button"
                    onClick={() => toggleSection(type)}
                    className="flex flex-1 items-center gap-3 text-left"
                >
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-indigo-600" />
                    </div>

                    <span className="font-semibold text-gray-800">
                        {title}
                    </span>

                    {expanded[type] ? (
                        <ChevronUpIcon className="w-5 h-5 ml-auto text-gray-400" />
                    ) : (
                        <ChevronDownIcon className="w-5 h-5 ml-auto text-gray-400" />
                    )}
                </button>

                <button
                    type="button"
                    onClick={() => copyToClipboard(content, type)}
                    className="ml-3 p-2 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                    title="Copy"
                >
                    {copied === type ? (
                        <CheckIcon className="w-5 h-5 text-green-500" />
                    ) : (
                        <ClipboardDocumentIcon className="w-5 h-5" />
                    )}
                </button>

            </div>

            {expanded[type] && (
                <div className="px-5 pb-5 border-t border-gray-100">
                    <p className="pt-4 text-sm leading-7 text-gray-600 whitespace-pre-wrap">
                        {content || 'No content available'}
                    </p>
                </div>
            )}

        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

            <div className="max-w-7xl mx-auto">

                {/* Header */}

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <SparklesIcon className="w-6 h-6 text-indigo-600" />

                            <span className="text-sm font-semibold text-indigo-600">
                                AI POWERED OUTREACH
                            </span>
                        </div>

                        <h1 className="text-3xl font-bold text-gray-900">
                            New Campaign
                        </h1>

                        <p className="text-gray-500 mt-2">
                            Create personalized cold emails with the power of AI.
                        </p>
                    </div>

                    {/* User Profile and Logout */}

                    <div className="flex items-center gap-3 flex-wrap">

                        <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex items-center gap-3 shadow-sm">

                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                                <SparklesIcon className="w-5 h-5 text-indigo-600" />
                            </div>

                            <div>
                                <p className="text-sm font-semibold text-gray-800">
                                    {user?.user?.name || user?.name || 'MailGen AI'}
                                </p>

                                <p className="text-xs text-green-600">
                                    AI Assistant Active
                                </p>
                            </div>

                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex items-center justify-center gap-2 px-4 py-3 bg-red-50 text-red-600 border border-red-200 rounded-xl font-semibold text-sm hover:bg-red-100 transition-colors"
                        >
                            <ArrowRightOnRectangleIcon className="w-5 h-5" />
                            Logout
                        </button>

                    </div>

                </div>

                {/* Navigation */}

                <div className="bg-white border border-gray-200 rounded-xl p-2 mb-8 shadow-sm flex flex-col sm:flex-row gap-2">

                    <button
                        type="button"
                        onClick={() => navigate('/dashboard')}
                        className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-indigo-600 text-white font-semibold text-sm shadow-sm"
                    >
                        <SparklesIcon className="w-5 h-5" />
                        New Campaign
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/history')}
                        className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-gray-600 font-semibold text-sm hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                    >
                        <ClockIcon className="w-5 h-5" />
                        Email History
                    </button>

                    {/* My Profile Navigation */}

                    <button
                        type="button"
                        onClick={() => navigate('/profile')}
                        className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-gray-600 font-semibold text-sm hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                    >
                        <UserCircleIcon className="w-5 h-5" />
                        My Profile
                    </button>

                </div>

                {/* Main Content */}

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

                    {/* Prompt Section */}

                    <div className="lg:col-span-2">

                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

                            <div className="p-6 border-b border-gray-100">

                                <div className="flex items-center gap-3 mb-2">

                                    <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                                        <EnvelopeIcon className="w-5 h-5 text-indigo-600" />
                                    </div>

                                    <h2 className="text-lg font-bold text-gray-900">
                                        Campaign Details
                                    </h2>

                                </div>

                                <p className="text-sm text-gray-500">
                                    Describe your prospect and your offer.
                                </p>

                            </div>

                            <form
                                onSubmit={handleGenerate}
                                className="p-6"
                            >

                                <label className="block text-sm font-semibold text-gray-700 mb-3">
                                    Context / Prompt
                                </label>

                                <textarea
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                    className="w-full min-h-64 border border-gray-300 rounded-xl p-4 text-sm text-gray-800 placeholder-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none"
                                    placeholder="Example: Write a professional cold email to a startup founder offering our AI-powered marketing solution. Keep it concise, personalized and engaging..."
                                />

                                <p className="text-xs text-gray-400 mt-2">
                                    Tip: Include the prospect's role, company and your offer for better results.
                                </p>

                                <button
                                    type="submit"
                                    disabled={loading || !prompt.trim()}
                                    className="mt-6 w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 px-5 rounded-xl shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <>
                                            <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                            Generating...
                                        </>
                                    ) : (
                                        <>
                                            <SparklesIcon className="w-5 h-5" />
                                            Generate with AI
                                        </>
                                    )}
                                </button>

                            </form>

                        </div>

                        {/* Info Card */}

                        <div className="mt-5 rounded-2xl p-5 bg-linear-to-br from-indigo-600 to-purple-600 text-white shadow-md">

                            <SparklesIcon className="w-7 h-7 mb-3" />

                            <h3 className="font-bold text-lg">
                                Smart AI Outreach
                            </h3>

                            <p className="text-sm text-indigo-100 mt-2 leading-6">
                                Generate personalized email sequences, LinkedIn messages and follow-ups in seconds.
                            </p>

                        </div>

                    </div>

                    {/* Results Section */}

                    <div className="lg:col-span-3">

                        {result ? (

                            <>
                                <div className="flex items-center justify-between mb-5">

                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900">
                                            AI Generated Results
                                        </h2>

                                        <p className="text-sm text-gray-500 mt-1">
                                            Your personalized outreach content is ready.
                                        </p>
                                    </div>

                                    <span className="px-3 py-1.5 bg-green-50 text-green-700 text-xs font-semibold rounded-full">
                                        Generated
                                    </span>

                                </div>

                                <ResultCard
                                    title="Subject Line"
                                    content={result.subject}
                                    type="subject"
                                    icon={EnvelopeIcon}
                                />

                                <ResultCard
                                    title="Cold Email"
                                    content={result.emailBody}
                                    type="email"
                                    icon={EnvelopeIcon}
                                />

                                <ResultCard
                                    title="LinkedIn DM"
                                    content={result.linkedInDM}
                                    type="linkedin"
                                    icon={ChatBubbleLeftRightIcon}
                                />

                                <ResultCard
                                    title="Follow-up Email"
                                    content={result.followUpEmail}
                                    type="followup"
                                    icon={PaperAirplaneIcon}
                                />
                            </>

                        ) : (

                            <div className="min-h-96 h-full bg-white border border-gray-200 rounded-2xl shadow-sm flex flex-col items-center justify-center text-center p-8">

                                <div className="w-20 h-20 rounded-2xl bg-indigo-50 flex items-center justify-center mb-5">
                                    <SparklesIcon className="w-10 h-10 text-indigo-600" />
                                </div>

                                <h2 className="text-xl font-bold text-gray-800">
                                    Your AI Results Will Appear Here
                                </h2>

                                <p className="text-sm text-gray-500 max-w-sm mt-3 leading-6">
                                    Enter your campaign details and click Generate with AI to create your cold email, LinkedIn DM and follow-up sequence.
                                </p>

                                <div className="grid grid-cols-3 gap-3 mt-8 w-full max-w-md">

                                    <div className="rounded-xl bg-indigo-50 p-3">
                                        <EnvelopeIcon className="w-6 h-6 text-indigo-600 mx-auto mb-2" />
                                        <p className="text-xs font-medium text-gray-700">
                                            Cold Email
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-purple-50 p-3">
                                        <ChatBubbleLeftRightIcon className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                                        <p className="text-xs font-medium text-gray-700">
                                            LinkedIn DM
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-blue-50 p-3">
                                        <PaperAirplaneIcon className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                                        <p className="text-xs font-medium text-gray-700">
                                            Follow-up
                                        </p>
                                    </div>

                                </div>

                            </div>

                        )}

                    </div>

                </div>

            </div>

        </div>
    );
};

export default Dashboard;
