import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import axiosInstance from '../utils/axiosInstance';

const ResetPIN = () => {
    const { token } = useParams();
    const navigate = useNavigate();

    const [pin, setPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [error, setError] = useState(null);
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleResetPIN = async (e) => {
        e.preventDefault();
        setError(null);
        setMessage(null);

        if (pin !== confirmPin) {
            setError("PINs do not match");
            return;
        }

        if (pin.length !== 4) {
            setError("PIN must be 4 digits");
            return;
        }

        setLoading(true);

        try {
            const response = await axiosInstance.put(`/notes/reset-pin/${token}`, { pin });
            setMessage(response.data.message);
            setTimeout(() => {
                navigate('/');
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
                <form onSubmit={handleResetPIN}>
                    <h4 className='text-2xl mb-7 font-bold text-[var(--text-primary)] text-center'>Reset PIN</h4>

                    <div className='space-y-4 mb-4'>
                        <input
                            type="password"
                            placeholder='New 4-digit PIN'
                            className='input-box bg-[var(--bg-primary)] tracking-widest text-center font-bold text-lg'
                            onChange={(e) => setPin(e.target.value)}
                        />

                        <input
                            type="password"
                            placeholder='Confirm New PIN'
                            className='input-box bg-[var(--bg-primary)] tracking-widest text-center font-bold text-lg'
                            value={confirmPin}
                            onChange={(e) => setConfirmPin(e.target.value)}
                            maxLength={4}
                        />
                    </div>

                    {error && <p className='text-red-500 text-xs pb-1 font-medium bg-red-100 dark:bg-red-900/30 p-2 rounded mb-2'>{error}</p>}
                    {message && <p className='text-green-500 text-xs pb-1 font-medium bg-green-100 dark:bg-green-900/30 p-2 rounded mb-2'>{message}</p>}

                    <button type='submit' className='btn-primary w-full' disabled={loading}>
                        {loading ? "Resetting..." : "Reset PIN"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ResetPIN;
