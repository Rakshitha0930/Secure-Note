import React, { useState } from 'react';
import { MdClose, MdLockOpen } from 'react-icons/md';
import axiosInstance from '../utils/axiosInstance';
import Modal from 'react-modal';

const UnlockNoteModal = ({ isShown, noteId, onClose, onUnlock }) => {
    const [pin, setPin] = useState('');
    const [error, setError] = useState('');

    const handleUnlock = async () => {
        try {
            const response = await axiosInstance.post(`/notes/unlock/${noteId}`, { pin });
            if (response.data) {
                onUnlock(response.data);
                onClose();
            }
        } catch (error) {
            setError(error.response?.data?.message || "Unexpected error occurred");
        }
    };

    return (
        <Modal
            isOpen={isShown}
            onRequestClose={onClose}
            contentLabel="Unlock Note"
            className="w-[90%] md:w-[350px] bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl mx-auto mt-20 p-6 shadow-2xl ring-1 ring-white/10 outline-none animate-scale-in"
            ariaHideApp={false}
            style={{ overlay: { backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, backdropFilter: 'blur(5px)' } }}
        >
            <div className='relative flex flex-col items-center'>
                <button
                    className='w-8 h-8 rounded-full flex items-center justify-center absolute -top-2 -right-2 hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors'
                    onClick={onClose}
                >
                    <MdClose className='text-lg' />
                </button>

                <div className='w-14 h-14 bg-[var(--primary-color)]/10 rounded-full flex items-center justify-center mb-4 text-[var(--primary-color)]'>
                    <MdLockOpen className='text-2xl' />
                </div>

                <h2 className='text-xl font-bold text-[var(--text-primary)] mb-2 text-center'>Unlock Note</h2>
                <p className='text-xs text-[var(--text-secondary)] mb-6 text-center'>Enter your PIN to access this protected note.</p>

                <div className='flex flex-col gap-4 w-full'>
                    <input
                        type="password"
                        placeholder='PIN'
                        className='input-box text-center tracking-[0.5em] font-bold text-lg h-12 border-2 focus:border-[var(--primary-color)] transition-all'
                        value={pin}
                        onChange={(e) => { setPin(e.target.value); setError(''); }}
                        maxLength={4}
                        autoFocus
                    />

                    {error && <p className='text-red-500 text-xs text-center font-medium bg-red-50 dark:bg-red-900/20 py-1 rounded'>{error}</p>}

                    <button className='btn-primary w-full py-2.5 shadow-lg shadow-indigo-500/20' onClick={handleUnlock}>
                        Unlock
                    </button>

                    <button
                        className='text-xs text-[var(--text-secondary)] hover:text-[var(--primary-color)] mt-2 self-center transition-colors font-medium'
                        onClick={async () => {
                            try {
                                const response = await axiosInstance.post(`/notes/forgot-pin/${noteId}`);
                                setError(response.data.message);
                            } catch (err) {
                                setError(err.response?.data?.message || "Failed to send reset link");
                            }
                        }}
                    >
                        Forgot PIN?
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default UnlockNoteModal;
