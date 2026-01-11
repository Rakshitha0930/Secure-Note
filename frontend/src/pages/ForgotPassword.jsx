import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import axiosInstance from '../utils/axiosInstance';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [error, setError] = useState(null);
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleForgotPassword = async (e) => {
        e.preventDefault();
        setError(null);
        setMessage(null);
        setLoading(true);

        try {
            const response = await axiosInstance.post('/auth/forgot-password', { email });
            setMessage(response.data.message);
        } catch (error) {
            setError(error.response?.data?.message || "An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='flex items-center justify-center min-h-screen bg-[var(--bg-secondary)] relative overflow-hidden'>
            <div className='w-96 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-10 shadow-xl relative z-10 animate-fade-in-up'>
                {!message ? (
                    <form onSubmit={handleForgotPassword}>
                        <h4 className='text-2xl mb-7 font-bold text-[var(--text-primary)] text-center'>Forgot Password</h4>

                        <input
                            type="text"
                            placeholder='Email'
                            className='input-box bg-[var(--bg-primary)] mb-4'
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />

                        {error && <p className='text-red-500 text-xs pb-1 font-medium bg-red-100 dark:bg-red-900/30 p-2 rounded mb-2'>{error}</p>}

                        <button type='submit' className='btn-primary w-full' disabled={loading}>
                            {loading ? "Sending..." : "Send Reset Link"}
                        </button>

                        <p className='text-sm text-center mt-6 text-[var(--text-secondary)]'>
                            Remember your password?{' '}
                            <Link to="/login" className='font-medium text-[var(--primary-color)] underline hover:opacity-80 transition-opacity'>
                                Login
                            </Link>
                        </p>
                    </form>
                ) : (
                    <div className='text-center'>
                        <h4 className='text-2xl mb-4 font-bold text-[var(--success-color)]'>Instructions Sent!</h4>
                        <p className='text-sm text-[var(--text-secondary)] mb-6 leading-relaxed'>
                            {message}
                        </p>

                        <div className='bg-[var(--primary-color)]/5 border border-[var(--primary-color)]/20 p-4 rounded-xl mb-6 text-left'>
                            <p className='text-xs text-[var(--primary-color)] font-bold mb-2 uppercase tracking-wider'>Next Steps:</p>
                            <ul className='text-xs text-[var(--text-secondary)] list-disc list-inside space-y-1.5 opacity-80'>
                                <li>Check your email inbox (and spam folder).</li>
                                <li>Click the link in the email to set a new password.</li>
                                <li className='font-bold text-[var(--primary-color)] opacity-100'>Testing Tip: Check backend terminal if no email.</li>
                            </ul>
                        </div>

                        <Link to="/login" className='btn-primary block text-center w-full'>
                            Back to Login
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ForgotPassword;
