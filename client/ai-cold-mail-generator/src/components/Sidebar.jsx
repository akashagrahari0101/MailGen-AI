
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

import {
    HomeIcon,
    PlusCircleIcon,
    ClockIcon,
    ArrowRightOnRectangleIcon,
    EnvelopeIcon,
    SparklesIcon,
    UserCircleIcon
} from '@heroicons/react/24/outline';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    const navigation = [
        {
            name: 'Dashboard',
            path: '/dashboard',
            icon: HomeIcon
        },
        {
            name: 'New Campaign',
            path: '/dashboard',
            icon: PlusCircleIcon
        },
        {
            name: 'Email History',
            path: '/history',
            icon: ClockIcon
        }
    ];

    const username = user?.name || user?.user?.name || 'User';
    const email = user?.email || user?.user?.email || 'Welcome to MailGen AI';

    return (
        <aside className="w-64 shrink-0 bg-white border-r border-gray-200 hidden md:flex flex-col h-full">

            {/* Logo */}
            <div className="h-20 flex items-center px-6 border-b border-gray-100">

                <div className="w-10 h-10 bg-linear-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-md">
                    <EnvelopeIcon className="w-6 h-6 text-white" />
                </div>

                <div className="ml-3">
                    <h1 className="text-xl font-bold text-gray-900">
                        MailGen <span className="text-indigo-600">AI</span>
                    </h1>
                    <p className="text-xs text-gray-400">
                        Smart Email Assistant
                    </p>
                </div>

            </div>

            {/* Navigation */}
            <div className="px-5 pt-7">

                <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                    Workspace
                </p>

                <nav className="space-y-2">

                    {navigation.map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.name}
                                to={item.path}
                                end={index === 0 || index === 1}
                                className={({ isActive }) => `
                                    flex items-center gap-3 px-4 py-3 rounded-xl
                                    font-medium text-sm transition-all duration-200
                                    ${
                                        isActive
                                            ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                                            : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                                    }
                                `}
                            >
                                <Icon className="w-5 h-5" />
                                {item.name}
                            </NavLink>
                        );
                    })}

                </nav>

            </div>

            {/* AI Promo */}
            <div className="mx-5 mt-8 p-4 rounded-2xl bg-linear-to-br from-indigo-600 to-purple-600 text-white">

                <div className="flex items-center gap-2 mb-2">
                    <SparklesIcon className="w-5 h-5" />
                    <span className="font-semibold text-sm">
                        AI Powered
                    </span>
                </div>

                <p className="text-xs text-indigo-100 leading-relaxed">
                    Create personalized cold emails and improve your outreach with AI.
                </p>

            </div>

            <div className="flex-1" />

            {/* User Profile */}
            <div className="p-5 border-t border-gray-100">

                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                    Account
                </p>

                <div className="flex items-center gap-3 mb-4">

                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                        <UserCircleIcon className="w-7 h-7 text-indigo-600" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-gray-800 truncate">
                            {username}
                        </p>

                        <p className="text-xs text-gray-400 truncate">
                            {email}
                        </p>
                    </div>

                </div>

                {/* Logout */}
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 hover:text-red-600 transition-all duration-200 font-medium text-sm"
                >
                    <ArrowRightOnRectangleIcon className="w-5 h-5" />
                    Logout
                </button>

            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-gray-100">
                <p className="text-xs text-center text-gray-400">
                    © 2026 MailGen AI
                </p>
            </div>

        </aside>
    );
};

export default Sidebar;
