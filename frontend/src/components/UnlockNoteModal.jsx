import React, { useState } from 'react';
import { MdClose } from 'react-icons/md';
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
            if (error.response && error.response.data && error.response.data.message) {
                setError(error.response.data.message);
            } else {
                setError("Unexpected error occurred");
            }
        }
    };

    return (
        <Modal
            isOpen={isShown}
            onRequestClose={onClose}
            contentLabel="Unlock Note"
            className="w-[90%] md:w-[350px] bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl mx-auto mt-20 p-6 shadow-2xl ring-1 ring-[var(--border-color)] outline-none animate-scale-in"
            ariaHideApp={false}
            style={{ overlay: { backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(3px)' } }}
        >
            <div className='relative'>
                <button
                    className='w-8 h-8 rounded-full flex items-center justify-center absolute -top-4 -right-4 hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors'
                    onClick={onClose}
                >
                    <MdClose className='text-lg' />
                </button>

                <h2 className='text-xl font-bold text-[var(--text-primary)] mb-4 text-center'>Unlock Note</h2>
                <div className='flex flex-col gap-4'>
                    <input
                        type="password"
                        placeholder='Enter PIN'
                        className='input-box text-center tracking-widest text-lg'
                        value={pin}
                        onChange={(e) => { setPin(e.target.value); setError(''); }}
                        maxLength={4}
                    />

                    {error && <p className='text-red-500 text-xs'>{error}</p>}

                    <button className='btn-primary' onClick={handleUnlock}>Unlock</button>

                    <button
                        className='text-xs text-primary underline mt-2 self-center hover:text-blue-600 transition-colors'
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
