
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

import api from '../utils/api';

import {
  ArrowLeftIcon,
  ClipboardDocumentIcon,
  ClockIcon,
  EnvelopeIcon,
  ChatBubbleLeftRightIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  TrashIcon,
  XMarkIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const EmailHistory = () => {
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  // Delete states
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);

      const response = await api.get('/ai/history');

      if (response.data.success) {
        setHistory(response.data.data || []);
      }
    } catch (error) {
      console.error('History Error:', error);

      toast.error(
        error.response?.data?.message || 'Unable to load email history'
      );
    } finally {
      setLoading(false);
    }
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied successfully!');
    } catch (error) {
      toast.error('Unable to copy text');
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // Delete Campaign
  const handleDelete = async () => {
    if (!deleteId || deleting) return;

    try {
      setDeleting(true);

      const response = await api.delete(`/ai/history/${deleteId}`);

      if (response.data.success) {
        setHistory((prevHistory) =>
          prevHistory.filter((item) => item._id !== deleteId)
        );

        if (expandedId === deleteId) {
          setExpandedId(null);
        }

        toast.success('Campaign deleted successfully!');
        setDeleteId(null);
      }
    } catch (error) {
      console.error('Delete Campaign Error:', error);

      toast.error(
        error.response?.data?.message || 'Unable to delete campaign'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              <ArrowLeftIcon className="w-5 h-5 text-gray-700" />
            </button>

            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Email History
              </h1>
              <p className="text-sm text-gray-500">
                Your previously generated campaigns
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            Create New Email
          </button>

        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Generated Campaigns
            </h2>
            <p className="text-gray-500 mt-1">
              View your previous AI-generated content.
            </p>
          </div>

          {!loading && (
            <span className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full text-sm font-semibold">
              {history.length} Campaigns
            </span>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-20">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-gray-500">
              Loading your email history...
            </p>
          </div>
        )}

        {/* Empty State */}
        {!loading && history.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
            <EnvelopeIcon className="w-14 h-14 text-gray-400 mx-auto" />

            <h3 className="text-xl font-semibold text-gray-900 mt-4">
              No Email History Found
            </h3>

            <p className="text-gray-500 mt-2">
              Generate your first cold email to see it here.
            </p>

            <button
              onClick={() => navigate('/dashboard')}
              className="mt-6 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Generate Email
            </button>
          </div>
        )}

        {/* History List */}
        {!loading && history.length > 0 && (
          <div className="space-y-5">

            {history.map((item) => {
              const isExpanded = expandedId === item._id;

              return (
                <div
                  key={item._id}
                  className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
                >

                  {/* Card Header */}
                  <div className="p-6">

                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">

                      <div className="flex-1">

                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                          <ClockIcon className="w-4 h-4" />
                          {formatDate(item.createdAt)}
                        </div>

                        <h3 className="text-lg font-bold text-gray-900">
                          {item.subject}
                        </h3>

                        <p className="text-sm text-gray-600 mt-3">
                          <span className="font-semibold text-gray-800">
                            Prompt:
                          </span>{' '}
                          {item.prompt}
                        </p>

                      </div>

                      <div className="flex flex-wrap items-center gap-2">

                        {/* View Details */}
                        <button
                          onClick={() => toggleExpand(item._id)}
                          className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
                        >
                          {isExpanded ? 'Hide Details' : 'View Details'}

                          {isExpanded ? (
                            <ChevronUpIcon className="w-4 h-4" />
                          ) : (
                            <ChevronDownIcon className="w-4 h-4" />
                          )}
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => setDeleteId(item._id)}
                          className="flex items-center justify-center gap-2 px-4 py-2 border border-red-200 rounded-lg text-red-600 hover:bg-red-50 transition"
                        >
                          <TrashIcon className="w-4 h-4" />
                          Delete
                        </button>

                      </div>

                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="border-t border-gray-200 p-6 space-y-6 bg-gray-50">

                      {/* Cold Email */}
                      <div className="bg-white rounded-xl border border-gray-200 p-5">

                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                            <EnvelopeIcon className="w-5 h-5 text-indigo-600" />
                            Cold Email
                          </h4>

                          <button
                            onClick={() => copyText(item.emailBody)}
                            className="p-2 hover:bg-gray-100 rounded-lg"
                            title="Copy email"
                          >
                            <ClipboardDocumentIcon className="w-5 h-5 text-gray-600" />
                          </button>
                        </div>

                        <p className="font-medium text-gray-800 mb-3">
                          {item.subject}
                        </p>

                        <p className="text-gray-600 whitespace-pre-wrap text-sm leading-7">
                          {item.emailBody}
                        </p>

                      </div>

                      {/* LinkedIn DM */}
                      <div className="bg-white rounded-xl border border-gray-200 p-5">

                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                            <ChatBubbleLeftRightIcon className="w-5 h-5 text-blue-600" />
                            LinkedIn Message
                          </h4>

                          <button
                            onClick={() => copyText(item.linkedInDM)}
                            className="p-2 hover:bg-gray-100 rounded-lg"
                            title="Copy LinkedIn message"
                          >
                            <ClipboardDocumentIcon className="w-5 h-5 text-gray-600" />
                          </button>
                        </div>

                        <p className="text-gray-600 whitespace-pre-wrap text-sm leading-7">
                          {item.linkedInDM}
                        </p>

                      </div>

                      {/* Follow Up */}
                      <div className="bg-white rounded-xl border border-gray-200 p-5">

                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                            <EnvelopeIcon className="w-5 h-5 text-purple-600" />
                            Follow-up Email
                          </h4>

                          <button
                            onClick={() => copyText(item.followUpEmail)}
                            className="p-2 hover:bg-gray-100 rounded-lg"
                            title="Copy follow-up email"
                          >
                            <ClipboardDocumentIcon className="w-5 h-5 text-gray-600" />
                          </button>
                        </div>

                        <p className="text-gray-600 whitespace-pre-wrap text-sm leading-7">
                          {item.followUpEmail}
                        </p>

                      </div>

                    </div>
                  )}

                </div>
              );
            })}

          </div>
        )}

      </main>

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">

          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6">

            <div className="flex items-center justify-between mb-4">

              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <ExclamationTriangleIcon className="w-6 h-6 text-red-600" />
              </div>

              <button
                onClick={() => !deleting && setDeleteId(null)}
                disabled={deleting}
                className="p-2 hover:bg-gray-100 rounded-lg disabled:opacity-50"
              >
                <XMarkIcon className="w-5 h-5 text-gray-500" />
              </button>

            </div>

            <h3 className="text-xl font-bold text-gray-900">
              Delete Campaign?
            </h3>

            <p className="text-gray-500 mt-2 leading-6">
              Are you sure you want to delete this campaign? This action
              cannot be undone.
            </p>

            <div className="flex justify-end gap-3 mt-7">

              <button
                onClick={() => setDeleteId(null)}
                disabled={deleting}
                className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-60"
              >
                <TrashIcon className="w-4 h-4" />
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default EmailHistory;
