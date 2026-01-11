import React from 'react';
import { MdOutlinePushPin, MdCreate, MdDelete, MdLock, MdVisibility } from 'react-icons/md';
import ReactMarkdown from 'react-markdown';
import moment from "moment";

const NoteCard = ({
    title,
    date,
    content,
    tags,
    isPinned,
    isProtected,
    onEdit,
    onDelete,
    onPinNote,
    onClick
}) => {
    return (
        <div className='group relative bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-5 transition-all duration-300 hover:shadow-[var(--shadow-md)] hover:-translate-y-1 cursor-pointer ease-out'>
            <div className='flex items-center justify-between'>
                <div className='flex items-center gap-2'>
                    {isProtected && <MdLock className='text-[var(--primary-color)] text-lg' />}
                    <h6 className='text-lg font-bold text-[var(--text-primary)] line-clamp-1'>
                        {title}
                    </h6>
                </div>

                <div className='flex items-center gap-2'>
                    {isPinned && <MdOutlinePushPin className='text-[var(--primary-color)] text-xl' />}
                    <span className='text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-primary)] px-2 py-1 rounded-md border border-[var(--border-color)]'>
                        {date ? new Date(date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
                    </span>
                </div>
            </div>

            <div className='text-[var(--text-secondary)] text-sm line-clamp-3 mb-4 min-h-[60px] markdown-preview'>
                <ReactMarkdown>{content}</ReactMarkdown>
            </div>

            <div className='flex items-center justify-between mt-5 pt-4 border-t border-[var(--border-color)]'>
                <div className='flex gap-2 text-xs font-semibold text-[var(--text-secondary)] opacity-80'>
                    {tags.map((tag, i) => <span key={i}>#{tag}</span>)}
                </div>

                <div className='flex items-center gap-1'>
                    <button
                        className='p-2 rounded-full hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--primary-color)] transition-colors'
                        onClick={(e) => { e.stopPropagation(); onClick ? onClick() : null; }} // Handle View logic
                        title="View"
                    >
                        <MdVisibility className='text-xl' />
                    </button>
                    <button
                        className='p-2 rounded-full hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--primary-color)] transition-colors'
                        onClick={(e) => { e.stopPropagation(); onEdit(); }}
                        title="Edit"
                    >
                        <MdCreate className='text-xl' />
                    </button>
                    <button
                        className='p-2 rounded-full hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-red-500 transition-colors'
                        onClick={(e) => { e.stopPropagation(); onDelete(); }}
                        title="Delete"
                    >
                        <MdDelete className='text-xl' />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NoteCard;
