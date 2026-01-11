import React, { useEffect, useState } from 'react';
import MainLayout from '../components/MainLayout';
import axiosInstance from '../utils/axiosInstance';
import { useNavigate } from 'react-router-dom';
import { MdSettings, MdPerson, MdLock, MdCheck, MdPalette } from 'react-icons/md';
import { useTheme } from '../contexts/ThemeContext';

const Settings = () => {
    const { theme, toggleTheme } = useTheme();
    const [userInfo, setUserInfo] = useState(null);
    const [name, setName] = useState('');
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const info = JSON.parse(localStorage.getItem('userInfo'));
        if (info) {
            setUserInfo(info);
            setName(info.name);
        } else {
            navigate('/login');
        }
    }, [navigate]);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        try {
            const response = await axiosInstance.put('/auth/profile', { name });
            if (response.data) {
                localStorage.setItem('userInfo', JSON.stringify(response.data));
                setUserInfo(response.data);
                setSuccess("Profile updated successfully!");
                setTimeout(() => setSuccess(null), 3000);
            }
        } catch (error) {
            setError(error.response?.data?.message || "An unexpected error occurred");
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        try {
            const response = await axiosInstance.put('/auth/change-password', {
                oldPassword,
                newPassword,
            });
            if (response.data) {
                setSuccess("Password updated successfully!");
                setOldPassword('');
                setNewPassword('');
                setConfirmPassword('');
                setTimeout(() => setSuccess(null), 3000);
            }
        } catch (error) {
            setError(error.response?.data?.message || "An unexpected error occurred");
        }
    };

    return (
        <MainLayout>
            <div className='container mx-auto px-4 md:px-8 mt-10 max-w-2xl'>
                <div className='mb-8'>
                    <h2 className='text-3xl font-bold text-[var(--text-primary)] tracking-wide drop-shadow-sm flex items-center gap-3'>
                        <MdSettings className='opacity-80' /> Settings
                    </h2>
                    <p className='text-[var(--text-secondary)] mt-1 font-light'>Manage your account details and security.</p>
                </div>

                {error && <p className='text-red-500 text-sm mb-4 bg-red-100 p-2 rounded'>{error}</p>}
                {success && <p className='text-green-500 text-sm mb-4 bg-green-100 p-2 rounded flex items-center gap-2'><MdCheck /> {success}</p>}

                <div className='space-y-8 animate-fade-in'>
                    {/* Theme Section */}
                    <div className='glass-effect rounded-xl p-6 border border-[var(--border-color)]'>
                        <h3 className='text-xl font-semibold mb-4 flex items-center gap-2 text-[var(--text-primary)]'>
                            <MdPalette className='text-primary' /> Theme
                        </h3>
                        <div className='flex items-center gap-4'>
                            <p className='text-sm text-slate-400'>Select your preferred theme:</p>
                            <select
                                className='text-sm bg-slate-100 dark:bg-slate-800 border rounded-md px-3 py-2 outline-none focus:border-primary transition-colors'
                                value={theme}
                                onChange={(e) => toggleTheme(e.target.value)}
                            >
                                <option value="light">Light</option>
                                <option value="dark">Dark</option>
                                <option value="midnight">Midnight</option>
                            </select>
                        </div>
                    </div>

                    {/* Profile Section */}
                    <div className='glass-effect rounded-xl p-6 border border-[var(--border-color)]'>
                        <h3 className='text-xl font-semibold mb-4 flex items-center gap-2 text-[var(--text-primary)]'>
                            <MdPerson className='text-primary' /> Update Profile
                        </h3>
                        <form onSubmit={handleUpdateProfile} className='space-y-4'>
                            <div>
                                <label className='text-xs text-slate-400'>Email Address (Non-editable)</label>
                                <input
                                    type="text"
                                    className='w-full text-sm text-[var(--text-primary)] bg-slate-100/50 dark:bg-slate-800/50 border border-[var(--border-color)] rounded-md p-2 outline-none cursor-not-allowed'
                                    value={userInfo?.email || ''}
                                    readOnly
                                />
                            </div>
                            <div>
                                <label className='text-xs text-slate-400'>Username</label>
                                <input
                                    type="text"
                                    placeholder='Username'
                                    className='w-full text-sm text-[var(--text-primary)] bg-transparent border border-[var(--border-color)] rounded-md p-2 outline-none focus:border-primary transition-colors'
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>
                            <button type='submit' className='btn-primary w-full py-2 rounded-md font-medium hover:opacity-90 transition-opacity'>
                                Save Changes
                            </button>
                        </form>
                    </div>

                    {/* Password Section */}
                    <div className='glass-effect rounded-xl p-6 border border-[var(--border-color)]'>
                        <h3 className='text-xl font-semibold mb-4 flex items-center gap-2 text-[var(--text-primary)]'>
                            <MdLock className='text-primary' /> Security
                        </h3>
                        <form onSubmit={handleChangePassword} className='space-y-4'>
                            <div>
                                <label className='text-xs text-slate-400'>Old Password</label>
                                <input
                                    type="password"
                                    placeholder='Old Password'
                                    className='w-full text-sm text-[var(--text-primary)] bg-transparent border border-[var(--border-color)] rounded-md p-2 outline-none focus:border-primary transition-colors'
                                    value={oldPassword}
                                    onChange={(e) => setOldPassword(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className='text-xs text-slate-400'>New Password</label>
                                <input
                                    type="password"
                                    placeholder='New Password'
                                    className='w-full text-sm text-[var(--text-primary)] bg-transparent border border-[var(--border-color)] rounded-md p-2 outline-none focus:border-primary transition-colors'
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className='text-xs text-slate-400'>Confirm New Password</label>
                                <input
                                    type="password"
                                    placeholder='Confirm New Password'
                                    className='w-full text-sm text-[var(--text-primary)] bg-transparent border border-[var(--border-color)] rounded-md p-2 outline-none focus:border-primary transition-colors'
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                />
                            </div>
                            <button type='submit' className='btn-primary w-full py-2 rounded-md font-medium hover:opacity-90 transition-opacity'>
                                Change Password
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </MainLayout >
    );
};

export default Settings;
