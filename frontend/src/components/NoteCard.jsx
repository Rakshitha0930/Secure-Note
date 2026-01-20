import React from 'react';
import { MdOutlinePushPin, MdCreate, MdDelete, MdLock, MdVisibility, MdArchive, MdUnarchive } from 'react-icons/md';
import ReactMarkdown from 'react-markdown';
import moment from "moment";

const NoteCard = ({
    title,
    date,
    content,
    tags,
    isPinned,
    isProtected,
    isArchived,
    onEdit,
    onDelete,
    onPinNote,
    onArchive,
    onClick
}) => {
    return (
        <div
            className='group relative bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-5 hover:shadow-lg transition-all duration-300 ease-out hover:-translate-y-1 cursor-pointer flex flex-col h-full overflow-hidden'
            onClick={onClick}
        >
            {/* Hover Gradient Overlay */}
            <div className='absolute inset-0 bg-gradient-to-br from-[var(--primary-color)]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none' />

            <div className='flex items-start justify-between mb-3 relative z-10'>
                <div className='flex-1 min-w-0 pr-3'>
                    <div className='flex items-center gap-2 mb-1'>
                        {isProtected && <MdLock className='text-[var(--primary-color)] text-base shrink-0' />}
                        <h6 className='text-base font-bold text-[var(--text-primary)] line-clamp-1 leading-tight group-hover:text-[var(--primary-color)] transition-colors'>
                            {title}
                        </h6>
                    </div>
                    <span className='text-xs font-medium text-[var(--text-secondary)] block'>
                        {date ? moment(date).format('Do MMM YYYY') : '-'}
                    </span>
                </div>

                <div className='shrink-0'>
                    {isPinned && <MdOutlinePushPin className='text-[var(--primary-color)] text-lg' />}
                </div>
            </div>

            <div className='text-[var(--text-secondary)] text-sm line-clamp-4 mb-4 flex-1 prose prose-sm dark:prose-invert max-w-none pointer-events-none opacity-90'>
                <ReactMarkdown>{content?.slice(0, 200)}</ReactMarkdown>
            </div>

            <div className='mt-auto pt-4 border-t border-[var(--divider-color)] relative z-10'>
                <div className='flex items-center justify-between'>
                    <div className='flex gap-1.5 flex-wrap flex-1 min-w-0 mr-2'>
                        {tags.map((tag, i) => (
                            <span key={i} className='px-2 py-0.5 rounded-md bg-[var(--bg-primary)] border border-[var(--border-color)] text-[10px] font-semibold text-[var(--text-secondary)] truncate max-w-[80px]'>
                                #{tag}
                            </span>
                        ))}
                    </div>

                    <div className='flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200'>
                        <button
                            className='btn-icon p-1.5 text-xs'
                            onClick={(e) => { e.stopPropagation(); onEdit(); }}
                            title="Edit"
                        >
                            <MdCreate size={16} />
                        </button>
                        <button
                            className='btn-icon p-1.5 text-xs'
                            onClick={(e) => { e.stopPropagation(); onArchive(); }}
                            title={isArchived ? "Unarchive" : "Archive"}
                        >
                            {isArchived ? <MdUnarchive size={16} /> : <MdArchive size={16} />}
                        </button>
                        <button
                            className='btn-icon p-1.5 text-xs hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500'
                            onClick={(e) => { e.stopPropagation(); onDelete(); }}
                            title="Delete"
                        >
                            <MdDelete size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NoteCard;
