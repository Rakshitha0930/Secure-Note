import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import axiosInstance from '../utils/axiosInstance';
import PasswordInput from '../components/Input/PasswordInput';

const ResetPassword = () => {
    const { token } = useParams();
    const navigate = useNavigate();

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState(null);
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError(null);
        setMessage(null);

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setLoading(true);

        try {
            const response = await axiosInstance.put(`/auth/reset-password/${token}`, { password });
            setMessage(response.data.message);
            setTimeout(() => {
                navigate('/login');
            }, 3000);
        } catch (error) {
            setError(error.response?.data?.message || "An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='flex items-center justify-center min-h-screen bg-[var(--bg-secondary)] relative overflow-hidden'>
            <div className='w-96 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-10 shadow-xl relative z-10 animate-fade-in-up'>
                <form onSubmit={handleResetPassword}>
                    <h4 className='text-2xl mb-7 font-bold text-[var(--text-primary)] text-center'>Reset Password</h4>

                    <div className='space-y-4 mb-4'>
                        <PasswordInput
                            placeholder='New Password'
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />

                        <PasswordInput
                            placeholder='Confirm New Password'
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                    </div>

                    {error && <p className='text-red-500 text-xs pb-1 font-medium bg-red-100 dark:bg-red-900/30 p-2 rounded mb-2'>{error}</p>}
                    {message && <p className='text-green-500 text-xs pb-1 font-medium bg-green-100 dark:bg-green-900/30 p-2 rounded mb-2'>{message}</p>}

                    <button type='submit' className='btn-primary w-full' disabled={loading}>
                        {loading ? "Resetting..." : "Reset Password"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ResetPassword;
