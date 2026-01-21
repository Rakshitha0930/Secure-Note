import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import { IoMdClose } from 'react-icons/io';

const Navbar = ({ userInfo }) => {
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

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
    }

    return (
        <div className='bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border-b border-white/20 dark:border-white/5 flex items-center justify-between px-6 py-3 sticky top-0 z-50 transition-all duration-300'>
            <div className='flex items-center gap-2 cursor-pointer' onClick={() => navigate('/')}>
                <h2 className='text-xl font-bold text-[var(--text-primary)] hidden md:block tracking-tight'>
                    Secure<span className='text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-fuchsia-600'>Notes</span>
                </h2>
            </div>

            {userInfo && (
                <div className='flex items-center gap-4'>
                    <div className='flex gap-1 text-sm font-semibold text-[var(--text-secondary)] bg-white/40 dark:bg-slate-800/40 p-1 rounded-xl border border-white/10 dark:border-white/5'>
                        <button onClick={() => navigate('/trash')} className='px-3 py-1.5 hover:bg-white hover:text-indigo-600 hover:shadow-sm dark:hover:bg-slate-700/50 dark:hover:text-indigo-400 rounded-lg transition-all'>Trash</button>
                        <button onClick={() => navigate('/history')} className='px-3 py-1.5 hover:bg-white hover:text-indigo-600 hover:shadow-sm dark:hover:bg-slate-700/50 dark:hover:text-indigo-400 rounded-lg transition-all'>History</button>
                    </div>

                    <div className='relative group'>
                        <div className='flex items-center gap-3 cursor-pointer p-1.5 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-xl transition-colors border border-transparent hover:border-white/20'>
                            <div className='w-9 h-9 flex items-center justify-center rounded-full text-white font-bold bg-gradient-to-br from-indigo-500 to-purple-600 shadow-md text-xs'>
                                {getInitials(userInfo.name)}
                            </div>
                            <div className='hidden sm:block text-left'>
                                <p className='text-xs font-bold text-[var(--text-primary)] leading-none'>{userInfo.name}</p>
                                <p className='text-[10px] text-[var(--text-secondary)] font-medium mt-0.5 opacity-80'>Free Plan</p>
                            </div>
                        </div>

                        {/* Dropdown Menu */}
                        <div className='absolute right-0 top-full mt-2 w-52 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl shadow-xl overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right z-[100] translate-y-2 group-hover:translate-y-0'>
                            <div className='p-3 border-b border-white/10 dark:border-white/5 bg-slate-50/50 dark:bg-slate-800/50'>
                                <p className='text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-1'>Account</p>
                                <p className='text-xs font-semibold text-[var(--text-primary)] truncate'>{userInfo.email}</p>
                            </div>
                            <div className='p-1.5 space-y-0.5'>
                                <button
                                    onClick={() => navigate('/settings')}
                                    className='w-full text-left px-3 py-2.5 text-sm text-[var(--text-secondary)] hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-300 rounded-xl transition-colors flex items-center gap-2 font-medium'
                                >
                                    Settings
                                </button>
                                <button
                                    onClick={onLogout}
                                    className='w-full text-left px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors flex items-center gap-2 font-medium'
                                >
                                    Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Navbar;
