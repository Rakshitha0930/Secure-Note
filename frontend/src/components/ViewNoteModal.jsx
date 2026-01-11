import React from 'react';
import Modal from 'react-modal';
import { MdClose, MdOutlinePushPin, MdLock } from 'react-icons/md';
import ReactMarkdown from 'react-markdown';
import moment from 'moment';

const ViewNoteModal = ({ isShown, noteData, onClose, onDelete, onEdit }) => {
    if (!noteData) return null;

    return (
        <Modal
            isOpen={isShown}
            onRequestClose={onClose}
            style={{
                overlay: { backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(5px)' },
            }}
            contentLabel="View Note"
            className="w-[90%] md:w-[600px] max-h-[85vh] bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl mx-auto mt-20 overflow-hidden shadow-2xl outline-none animate-scale-in flex flex-col"
            ariaHideApp={false}
        >
            {/* Header */}
            <div className="p-6 border-b border-[var(--border-color)] flex items-start justify-between bg-[var(--bg-secondary)]/30">
                <div>
                    <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">{noteData.title}</h2>
                    <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
                        <span>{moment(noteData.createdAt).format("Do MMM YYYY")}</span>
                        {noteData.isPinned && (
                            <span className="flex items-center gap-1 text-[var(--primary-color)] font-medium bg-[var(--primary-color)]/10 px-2 py-0.5 rounded">
                                <MdOutlinePushPin /> Pinned
                            </span>
                        )}
                        {noteData.isProtected && (
                            <span className="flex items-center gap-1 text-amber-500 font-medium bg-amber-500/10 px-2 py-0.5 rounded">
                                <MdLock /> Protected
                            </span>
                        )}
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="p-2 rounded-full hover:bg-[var(--border-color)] text-[var(--text-secondary)] transition-colors"
                >
                    <MdClose className="text-xl" />
                </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto flex-1 text-[var(--text-primary)] leading-relaxed">
                <div className="markdown-preview prose dark:prose-invert max-w-none">
                    <ReactMarkdown>{noteData.content}</ReactMarkdown>
                </div>

                {noteData.tags && noteData.tags.length > 0 && (
                    <div className='flex flex-wrap gap-2 mt-6 pt-6 border-t border-[var(--border-color)] border-dashed'>
                        {noteData.tags.map((tag, index) => (
                            <span key={index} className='text-xs font-medium px-2 py-1 bg-[var(--bg-secondary)] text-[var(--text-secondary)] rounded-md'>
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-[var(--border-color)] bg-[var(--bg-secondary)]/30 flex justify-end gap-3">
                <button
                    onClick={() => { onClose(); onDelete(noteData); }}
                    className="px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                >
                    Delete
                </button>
                <button
                    onClick={() => { onClose(); onEdit(noteData); }}
                    className="btn-primary px-6 py-2"
                >
                    Edit Note
                </button>
            </div>
        </Modal>
    );
};

export default ViewNoteModal;
