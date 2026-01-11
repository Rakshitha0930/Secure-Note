import React from 'react';
import Modal from 'react-modal';
import { MdDelete, MdClose, MdWarning } from 'react-icons/md';

const DeleteModal = ({ isOpen, onRequestClose, onDelete }) => {
    return (
        <Modal
            isOpen={isOpen}
            onRequestClose={onRequestClose}
            style={{
                overlay: { backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 60, backdropFilter: 'blur(5px)' },
            }}
            contentLabel="Delete Confirmation"
            className="w-[90%] md:w-[450px] bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl outline-none shadow-xl absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 p-0 overflow-hidden animate-scale-in"
            ariaHideApp={false}
        >
            <div className="p-6">
                <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
                        <MdWarning className="text-2xl text-red-500" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-[var(--text-primary)] mb-2">Delete this note?</h2>
                        <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-4">
                            Are you sure you want to move this note to trash?
                            <span className="block mt-1 font-medium text-amber-500">
                                You can restore it from Trash within 7 days.
                            </span>
                        </p>
                    </div>
                </div>

                <div className="flex items-center justify-end gap-3 mt-4">
                    <button
                        onClick={onRequestClose}
                        className="px-4 py-2 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--border-color)]/50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onDelete}
                        className="px-4 py-2 rounded-lg text-sm font-medium bg-red-500 hover:bg-red-600 text-white shadow-sm hover:shadow-md transition-all flex items-center gap-2"
                    >
                        <MdDelete /> Delete
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default DeleteModal;
