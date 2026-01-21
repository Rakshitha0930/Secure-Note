import React from 'react';
import { MdOutlinePushPin, MdCreate, MdDelete, MdLock, MdVisibility, MdArchive, MdUnarchive, MdHistory, MdTimer } from 'react-icons/md';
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
    onHistory,
    onClick,
    expiresAt
}) => {
    return (
        <div
            className='group relative bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border border-white/40 dark:border-white/5 rounded-2xl p-5 hover:shadow-xl transition-all duration-300 ease-out hover:-translate-y-1.5 cursor-pointer flex flex-col h-full overflow-hidden'
            onClick={onClick}
        >
            {/* Hover Gradient Border Effect (Make-shift border via pseudo or inset shadow) */}
            <div className='absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-[var(--primary-color)]/20 transition-colors duration-300 pointer-events-none' />

            <div className='flex items-start justify-between mb-3 relative z-10'>
                <div className='flex-1 min-w-0 pr-3'>
                    <div className='flex items-center gap-2 mb-1.5'>
                        {isProtected && <MdLock className='text-[var(--primary-color)] text-lg shrink-0 drop-shadow-sm' />}
                        <h6 className='text-lg font-bold text-[var(--text-primary)] line-clamp-1 leading-tight group-hover:text-[var(--primary-color)] transition-colors tracking-tight'>
                            {title}
                        </h6>
                    </div>
                    <div className='flex items-center gap-3'>
                        <span className='text-xs font-semibold text-[var(--text-secondary)] block uppercase tracking-wider opacity-80'>
                            {date ? moment(date).format('MMM Do, YYYY') : '-'}
                        </span>
                        {expiresAt && (
                            <span className='flex items-center gap-1 text-[10px] font-bold text-red-500 bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20 uppercase tracking-tight'>
                                <MdTimer size={14} />
                                {moment(expiresAt).fromNow(true)} left
                            </span>
                        )}
                    </div>
                </div>

                <div className='shrink-0'>
                    {isPinned && <MdOutlinePushPin className='text-[var(--primary-color)] text-xl drop-shadow-sm rotate-45' />}
                </div>
            </div>

            <div className='text-[var(--text-secondary)] text-sm leading-relaxed line-clamp-4 mb-5 flex-1 prose prose-sm dark:prose-invert max-w-none pointer-events-none opacity-90 font-medium'>
                <ReactMarkdown>{content?.slice(0, 200)}</ReactMarkdown>
            </div>

            <div className='mt-auto pt-4 border-t border-[var(--divider-color)] relative z-10'>
                <div className='flex items-center justify-between'>
                    <div className='flex gap-1.5 flex-wrap flex-1 min-w-0 mr-2'>
                        {tags.map((tag, i) => (
                            <span key={i} className='px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-[11px] font-bold text-indigo-600 dark:text-indigo-300 truncate max-w-[100px] border border-indigo-100 dark:border-indigo-800/50'>
                                #{tag}
                            </span>
                        ))}
                    </div>

                    <div className='flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0'>
                        <button
                            className='btn-icon p-2 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-900/20 dark:hover:text-indigo-400'
                            onClick={(e) => { e.stopPropagation(); onHistory(); }}
                            title="History"
                        >
                            <MdHistory size={18} />
                        </button>
                        <button
                            className='btn-icon p-2 hover:bg-green-50 hover:text-green-600 dark:hover:bg-green-900/20 dark:hover:text-green-400'
                            onClick={(e) => { e.stopPropagation(); onEdit(); }}
                            title="Edit"
                        >
                            <MdCreate size={18} />
                        </button>
                        <button
                            className='btn-icon p-2 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-900/20 dark:hover:text-amber-400'
                            onClick={(e) => { e.stopPropagation(); onArchive(); }}
                            title={isArchived ? "Unarchive" : "Archive"}
                        >
                            {isArchived ? <MdUnarchive size={18} /> : <MdArchive size={18} />}
                        </button>
                        <button
                            className='btn-icon p-2 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20 dark:hover:text-red-400'
                            onClick={(e) => { e.stopPropagation(); onDelete(); }}
                            title="Delete"
                        >
                            <MdDelete size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NoteCard;
