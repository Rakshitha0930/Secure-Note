import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    MdDashboard,
    MdOutlinePushPin,
    MdDelete,
    MdHistory,
    MdSettings,
    MdLogout,
    MdMenu,
    MdClose,
    MdDarkMode,
    MdLightMode,
    MdArchive,
    MdChevronLeft,
    MdChevronRight
} from 'react-icons/md';
import { useTheme } from '../contexts/ThemeContext';

const Sidebar = ({ userInfo }) => {
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);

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
        { path: '/dashboard', label: 'My Notes', icon: <MdDashboard size={22} /> },
        { path: '/pinned', label: 'Pinned', icon: <MdOutlinePushPin size={22} /> },
        { path: '/archive', label: 'Archive', icon: <MdArchive size={22} /> },
        { path: '/trash', label: 'Trash', icon: <MdDelete size={22} /> },
        { path: '/history', label: 'History', icon: <MdHistory size={22} /> },
        { path: '/settings', label: 'Settings', icon: <MdSettings size={22} /> },
    ];

    const toggleCollapse = () => setIsCollapsed(!isCollapsed);

    return (
        <>
            {/* Mobile Header */}
            <div className='md:hidden flex items-center justify-between p-4 bg-[var(--bg-secondary)] border-b border-[var(--border-color)] sticky top-0 z-50'>
                <div className='flex items-center gap-2'>
                    <div className='w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md'>
                        SN
                    </div>
                    <h2 className='text-lg font-bold text-[var(--text-primary)]'>SecureNotes</h2>
                </div>
                <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className='text-[var(--text-primary)] p-1 rounded-lg hover:bg-[var(--bg-primary)]'>
                    {isMobileMenuOpen ? <MdClose size={24} /> : <MdMenu size={24} />}
                </button>
            </div>

            {/* Sidebar Container */}
            <aside
                className={`
                    fixed inset-y-0 left-0 z-40 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border-r border-white/20 dark:border-white/5
                    transform transition-all duration-300 ease-in-out flex flex-col shadow-2xl md:shadow-none
                    ${isMobileMenuOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64'} 
                    md:translate-x-0 md:static ${isCollapsed ? 'md:w-20' : 'md:w-64'} h-full
                `}
            >
                {/* Logo Area */}
                <div className={`h-20 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between px-6'} border-b border-white/10 dark:border-white/5 relative`}>
                    <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''} transition-all duration-300`}>
                        <div className={`
                            rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/30
                            transition-all duration-300 ${isCollapsed ? 'w-10 h-10 text-base' : 'w-9 h-9 text-sm'}
                        `}>
                            SN
                        </div>
                        {!isCollapsed && (
                            <h2 className='text-xl font-bold text-[var(--text-primary)] tracking-tight'>
                                Secure<span className='text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-fuchsia-600'>Notes</span>
                            </h2>
                        )}
                    </div>

                    {/* Desktop Collapse Toggle */}
                    <button
                        onClick={toggleCollapse}
                        className={`hidden md:flex items-center justify-center w-7 h-7 rounded-full bg-white dark:bg-slate-800 border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--primary-color)] transition-all hover:scale-110 absolute -right-3.5 top-7 z-50 shadow-sm`}
                    >
                        {isCollapsed ? <MdChevronRight /> : <MdChevronLeft />}
                    </button>
                </div>

                {/* Navigation Items */}
                <div className='flex-1 overflow-y-auto py-6 px-3 space-y-1.5'>
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsMobileMenuOpen(false)}
                            title={isCollapsed ? item.label : ""}
                            className={({ isActive }) => `
                                flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition-all duration-300 group relative overflow-hidden
                                ${isActive
                                    ? 'text-white shadow-lg shadow-indigo-500/25'
                                    : 'text-[var(--text-secondary)] hover:bg-white/50 dark:hover:bg-slate-800/50 hover:text-[var(--text-primary)] hover:translate-x-1'
                                }
                                ${isCollapsed ? 'justify-center px-0' : ''}
                            `}
                        >
                            {({ isActive }) => (
                                <>
                                    {isActive && (
                                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-fuchsia-600 opacity-100 z-0" />
                                    )}
                                    <span className={`relative z-10 text-xl transition-transform duration-200 ${isCollapsed ? "scale-110" : "group-hover:scale-110"}`}>{item.icon}</span>

                                    {!isCollapsed && (
                                        <span className="relative z-10 truncate">{item.label}</span>
                                    )}
                                </>
                            )}
                        </NavLink>
                    ))}
                </div>

                {/* Bottom Profile & Theme Section */}
                <div className='p-4 border-t border-white/10 dark:border-white/5 space-y-4'>
                    {/* Theme Toggle */}
                    <button
                        onClick={() => toggleTheme(theme === 'dark' ? 'light' : 'dark')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:bg-white/50 dark:hover:bg-slate-800/50 hover:text-[var(--text-primary)] transition-all active:scale-95 ${isCollapsed ? 'justify-center' : ''}`}
                        title="Toggle Theme"
                    >
                        {theme === 'dark' ? <MdLightMode size={20} className="text-amber-400 drop-shadow-sm" /> : <MdDarkMode size={20} className="text-indigo-600 drop-shadow-sm" />}
                        {!isCollapsed && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
                    </button>

                    {/* Profile */}
                    <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''} bg-white/40 dark:bg-slate-800/40 p-2.5 rounded-xl border border-white/20 dark:border-white/5 transition-all hover:border-indigo-500/30 group cursor-pointer backdrop-blur-md`}>
                        <div className='w-9 h-9 rounded-full bg-gradient-to-tr from-sky-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm shadow-md shrink-0 border border-white/20'>
                            {getInitials(userInfo?.name)}
                        </div>

                        {!isCollapsed && (
                            <div className='flex-1 min-w-0'>
                                <p className='text-sm font-bold text-[var(--text-primary)] truncate leading-tight'>{userInfo?.name}</p>
                                <button
                                    onClick={(e) => { e.stopPropagation(); onLogout(); }}
                                    className='text-xs text-[var(--text-secondary)] group-hover:text-red-500 font-semibold flex items-center gap-1 mt-0.5 transition-colors'
                                >
                                    Log Out
                                </button>
                            </div>
                        )}

                        {isCollapsed && (
                            <button onClick={onLogout} title="Logout" className='absolute left-14 p-2.5 bg-white dark:bg-slate-800 text-red-500 rounded-xl shadow-xl opacity-0 hover:opacity-100 z-50 pointer-events-auto transition-all translate-x-3 group-hover:translate-x-5 group-hover:opacity-100 border border-slate-100 dark:border-slate-700'>
                                <MdLogout size={18} />
                            </button>
                        )}
                    </div>
                </div>
            </aside>

            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
                <div
                    className='fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-30 md:hidden transition-opacity duration-300'
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}
        </>
    );
};

export default Sidebar;
