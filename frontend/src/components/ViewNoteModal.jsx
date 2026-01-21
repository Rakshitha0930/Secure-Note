import React from 'react';
import Modal from 'react-modal';
import { MdClose, MdOutlinePushPin, MdLock, MdDelete, MdEdit, MdTimer } from 'react-icons/md';
import ReactMarkdown from 'react-markdown';
import moment from 'moment';

const ViewNoteModal = ({ isShown, noteData, onClose, onDelete, onEdit }) => {
    if (!noteData) return null;

    return (
        <Modal
            isOpen={isShown}
            onRequestClose={onClose}
            style={{
                overlay: { backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, backdropFilter: 'blur(5px)' },
            }}
            contentLabel="View Note"
            className="w-[90%] md:w-[700px] max-h-[85vh] bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl mx-auto mt-20 overflow-hidden shadow-2xl outline-none animate-scale-in flex flex-col ring-1 ring-white/10"
            ariaHideApp={false}
        >
            {/* Header */}
            <div className="p-6 border-b border-[var(--border-color)] flex items-start justify-between bg-[var(--bg-secondary)]/50 backdrop-blur-sm sticky top-0 z-10">
                <div className="flex-1 min-w-0 pr-4">
                    <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-3 leading-tight">{noteData.title}</h2>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)] font-medium">
                        <span className="bg-[var(--bg-primary)] px-2 py-1 rounded border border-[var(--border-color)]">
                            {moment(noteData.createdAt).format("MMMM Do YYYY, h:mm a")}
                        </span>
                        {noteData.isPinned && (
                            <span className="flex items-center gap-1 text-[var(--primary-color)] bg-[var(--primary-color)]/10 px-2 py-1 rounded border border-[var(--primary-color)]/20">
                                <MdOutlinePushPin /> Pinned
                            </span>
                        )}
                        {noteData.isProtected && (
                            <span className="flex items-center gap-1 text-amber-500 bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20">
                                <MdLock /> Protected
                            </span>
                        )}
                        {noteData.expiresAt && (
                            <span className="flex items-center gap-1 text-red-500 bg-red-500/10 px-2 py-1 rounded border border-red-500/20">
                                <MdTimer /> Auto-delete: {moment(noteData.expiresAt).format("MMM Do, h:mm a")}
                            </span>
                        )}
                    </div>
                </div>
                <button
                    onClick={onClose}
                    className="p-2 rounded-full hover:bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0"
                >
                    <MdClose className="text-2xl" />
                </button>
            </div>

            {/* Content */}
            <div className="p-8 overflow-y-auto flex-1 text-[var(--text-primary)] leading-relaxed custom-scrollbar">
                <div className="markdown-preview prose prose-lg dark:prose-invert max-w-none">
                    <ReactMarkdown>{noteData.content}</ReactMarkdown>
                </div>

                {noteData.tags && noteData.tags.length > 0 && (
                    <div className='flex flex-wrap gap-2 mt-8 pt-6 border-t border-[var(--border-color)]'>
                        {noteData.tags.map((tag, index) => (
                            <span key={index} className='text-xs font-semibold px-3 py-1.5 bg-[var(--primary-color)]/5 text-[var(--primary-color)] rounded-lg border border-[var(--primary-color)]/10'>
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* Footer Actions */}
            <div className="p-5 border-t border-[var(--border-color)] bg-[var(--bg-secondary)]/30 flex justify-end gap-3 sticky bottom-0 z-10 backdrop-blur-md">
                <button
                    onClick={() => { onClose(); onDelete(noteData); }}
                    className="px-5 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-colors flex items-center gap-2"
                >
                    <MdDelete className="text-lg" /> Delete
                </button>
                <button
                    onClick={() => { onClose(); onEdit(noteData); }}
                    className="btn-primary px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-500/20 flex items-center gap-2"
                >
                    <MdEdit className="text-lg" /> Edit Note
                </button>
            </div>
        </Modal>
    );
};

export default ViewNoteModal;
