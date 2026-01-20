import React from 'react';
import Modal from 'react-modal';
import { MdDelete, MdClose, MdWarning } from 'react-icons/md';

const DeleteModal = ({ isOpen, onRequestClose, onDelete }) => {
    return (
        <Modal
            isOpen={isOpen}
            onRequestClose={onRequestClose}
            style={{
                overlay: { backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1000, backdropFilter: 'blur(5px)' },
            }}
            contentLabel="Delete Confirmation"
            className="w-[90%] md:w-[400px] bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl outline-none shadow-2xl absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 p-0 overflow-hidden animate-scale-in ring-1 ring-white/10"
            ariaHideApp={false}
        >
            <div className="p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4 text-red-500 animate-pulse">
                    <MdDelete className="text-3xl" />
                </div>

                <h2 className="text-xl font-bold text-[var(--text-primary)] mb-2">Delete Note?</h2>
                <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-6">
                    Are you sure you want to move this note to trash? You can restore it later if needed.
                </p>

                <div className="flex items-center justify-center gap-3">
                    <button
                        onClick={onRequestClose}
                        className="px-5 py-2.5 rounded-xl text-sm font-semibold text-[var(--text-secondary)] bg-[var(--bg-secondary)] hover:bg-[var(--border-color)] transition-colors flex-1"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onDelete}
                        className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/30 transition-all flex-1"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default DeleteModal;
