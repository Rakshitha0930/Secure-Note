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
        <div className='bg-white border-b border-slate-200 flex items-center justify-between px-6 py-3 sticky top-0 z-50'>
            <div className='flex items-center gap-2 cursor-pointer' onClick={() => navigate('/')}>
                <h2 className='text-xl font-bold text-slate-800 hidden md:block'>SecureNotes</h2>
            </div>

            {userInfo && (
                <div className='flex items-center gap-4'>
                    <div className='flex gap-1 text-sm font-medium text-slate-600 bg-slate-100 p-1 rounded-lg'>
                        <button onClick={() => navigate('/trash')} className='px-3 py-1.5 hover:bg-white hover:text-indigo-600 hover:shadow-sm rounded-md transition-all'>Trash</button>
                        <button onClick={() => navigate('/history')} className='px-3 py-1.5 hover:bg-white hover:text-indigo-600 hover:shadow-sm rounded-md transition-all'>History</button>
                    </div>

                    <div className='relative group'>
                        <div className='flex items-center gap-3 cursor-pointer p-1.5 hover:bg-slate-50 rounded-lg transition-colors'>
                            <div className='w-8 h-8 flex items-center justify-center rounded-full text-white font-bold bg-indigo-600 shadow-sm text-xs'>
                                {getInitials(userInfo.name)}
                            </div>
                            <div className='hidden sm:block text-left'>
                                <p className='text-xs font-semibold text-slate-700 leading-none'>{userInfo.name}</p>
                                <p className='text-[10px] text-slate-400 font-medium mt-0.5'>Free Plan</p>
                            </div>
                        </div>

                        {/* Dropdown Menu */}
                        <div className='absolute right-0 top-full mt-2 w-48 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right z-[100]'>
                            <div className='p-3 border-b border-slate-100 bg-slate-50'>
                                <p className='text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1'>Account</p>
                                <p className='text-xs font-medium text-slate-700 truncate'>{userInfo.email}</p>
                            </div>
                            <div className='p-1'>
                                <button
                                    onClick={() => navigate('/settings')}
                                    className='w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 rounded-md transition-colors flex items-center gap-2'
                                >
                                    Settings
                                </button>
                                <button
                                    onClick={onLogout}
                                    className='w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors flex items-center gap-2'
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
