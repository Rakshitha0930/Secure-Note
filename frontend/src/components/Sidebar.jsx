import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { MdDashboard, MdOutlinePushPin, MdDelete, MdHistory, MdSettings, MdLogout, MdMenu, MdClose, MdDarkMode, MdLightMode, MdNightsStay } from 'react-icons/md';
import { useTheme } from '../contexts/ThemeContext';

const Sidebar = ({ userInfo }) => {
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const onLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const getInitials = (name) => {
        if (!name) return "";
        const parts = name.split(" ");
        let initials = "";
        for (let i = 0; i < Math.min(parts.length, 2); i++) {
            initials += parts[i][0];
        }
        return initials.toUpperCase();
    };

    const navItems = [
        { path: '/dashboard', label: 'My Notes', icon: <MdDashboard /> },
        { path: '/pinned', label: 'Pinned', icon: <MdOutlinePushPin /> },
        { path: '/trash', label: 'Trash', icon: <MdDelete /> },
        { path: '/history', label: 'History', icon: <MdHistory /> },
        { path: '/settings', label: 'Settings', icon: <MdSettings /> },
    ];

    const ThemeIcon = () => {
        if (theme === 'dark') return <MdDarkMode />;
        if (theme === 'midnight') return <MdNightsStay />;
        return <MdLightMode />;
    };

    const handleThemeToggle = () => {
        if (theme === 'light') toggleTheme('dark');
        else if (theme === 'dark') toggleTheme('midnight');
        else toggleTheme('light');
    };

    return (
        <>
            {/* Mobile Header */}
            <div className='md:hidden flex items-center justify-between p-4 bg-[var(--bg-secondary)] border-b border-[var(--border-color)] sticky top-0 z-50'>
                <div className='flex items-center gap-2'>
                    <h2 className='text-lg font-bold text-[var(--text-primary)]'>SecureNotes</h2>
                </div>
                <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className='text-[var(--text-primary)]'>
                    {isMobileMenuOpen ? <MdClose size={24} /> : <MdMenu size={24} />}
                </button>
            </div>

            {/* Sidebar Container */}
            <div className={`
                fixed inset-y-0 left-0 z-40 w-64 bg-[var(--bg-secondary)] border-r border-[var(--border-color)] transform transition-transform duration-300 ease-in-out flex flex-col
                ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static md:h-screen
            `}>
                {/* Logo Area */}
                <div className='p-6 hidden md:block'>
                    <h2 className='text-xl font-bold text-[var(--text-primary)] flex items-center gap-2'>
                        <span className='w-8 h-8 rounded-lg bg-[var(--primary-color)] flex items-center justify-center text-white text-sm'>SN</span>
                        SecureNotes
                    </h2>
                </div>

                {/* Navigation Items */}
                <div className='flex-1 overflow-y-auto py-4 px-3 space-y-1'>
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={({ isActive }) => `
                                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                                ${isActive
                                    ? 'bg-[var(--primary-color)] text-white shadow-sm'
                                    : 'text-[var(--text-secondary)] hover:bg-[var(--border-color)]/50 hover:text-[var(--text-primary)]'
                                }
                            `}
                        >
                            <span className="text-lg">{item.icon}</span>
                            {item.label}
                        </NavLink>
                    ))}
                </div>

                {/* Bottom Section */}
                <div className='p-4 border-t border-[var(--border-color)]'>
                    <div className='flex items-center justify-between mb-4'>
                        <button
                            onClick={handleThemeToggle}
                            className='flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors'
                        >
                            <span className='p-1.5 rounded-md bg-[var(--border-color)]/30'><ThemeIcon /></span>
                            {theme.charAt(0).toUpperCase() + theme.slice(1)} Mode
                        </button>
                    </div>

                    <div className='flex items-center gap-3'>
                        <div className='w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-sm'>
                            {getInitials(userInfo?.name)}
                        </div>
                        <div className='flex-1 min-w-0'>
                            <p className='text-sm font-medium text-[var(--text-primary)] truncate'>{userInfo?.name}</p>
                            <button onClick={onLogout} className='text-xs text-red-500 hover:text-red-600 font-medium flex items-center gap-1 mt-0.5'>
                                <MdLogout size={12} /> Logout
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
                <div
                    className='fixed inset-0 bg-black/20 backdrop-blur-sm z-30 md:hidden'
                    onClick={() => setIsMobileMenuOpen(false)}
                ></div>
            )}
        </>
    );
};

export default Sidebar;
