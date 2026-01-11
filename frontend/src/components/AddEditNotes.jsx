import React, { useState, useEffect } from 'react';
import { MdClose, MdFormatBold, MdFormatItalic, MdFormatListBulleted } from 'react-icons/md';
import ReactMarkdown from 'react-markdown';
import axiosInstance from '../utils/axiosInstance';
import DatePicker from "react-datepicker";
import { toast } from 'react-toastify';

const AddEditNotes = ({ noteData, type, getAllNotes, onClose }) => {
    const [title, setTitle] = useState(noteData?.title || '');
    const [content, setContent] = useState(noteData?.content || '');
    const [tags, setTags] = useState(noteData?.tags || []);
    // Do not pre-fill PIN with hashed value. User must enter a new one to change it, or leave it to keep existing.
    const [pin, setPin] = useState('');
    const [reminder, setReminder] = useState(noteData?.reminder ? new Date(noteData.reminder) : null);
    const [enablePin, setEnablePin] = useState(noteData?.isProtected || false); // Use isProtected to toggle switch
    const [isPinned, setIsPinned] = useState(noteData?.isPinned || false);
    const [isArchived, setIsArchived] = useState(noteData?.isArchived || false);
    const [error, setError] = useState(null);
    const [lastSaved, setLastSaved] = useState(null);
    const [isPreview, setIsPreview] = useState(false);

    // Auto-save logic
    useEffect(() => {
        // Only auto-save if we are in edit mode and have basic data
        if (type === 'edit' && noteData?._id && (title || content)) {
            const timeoutId = setTimeout(() => {
                handleAutoSave();
            }, 2000); // Auto-save after 2 seconds of inactivity

            return () => clearTimeout(timeoutId);
        }
    }, [title, content, tags, pin, reminder, isArchived, isPinned]);

    const handleAutoSave = async () => {
        try {
            // Simplified update for auto-save (silent)
            await axiosInstance.put('/notes/' + noteData._id, {
                title,
                content,
                tags,
                pin: enablePin && pin ? pin : undefined,
                reminder,
                isArchived,
                isPinned
            });
            setLastSaved(new Date());
            // Optional: toast.info("Auto-saved", { autoClose: 1000, hideProgressBar: true });
        } catch (err) {
            console.error("Auto-save failed", err);
        }
    };

    const addNewNote = async () => {
        try {
            const response = await axiosInstance.post('/notes', {
                title,
                content,
                tags,
                pin: enablePin ? pin : null,
                reminder,
                isArchived,
                isPinned
            });

            if (response.data) {
                getAllNotes();
                onClose();
            }
        } catch (error) {
            if (error.response && error.response.data && error.response.data.message) {
                setError(error.response.data.message);
            }
        }
    };

    const editNote = async () => {
        try {
            const response = await axiosInstance.put('/notes/' + noteData._id, {
                title,
                content,
                tags,
                pin: enablePin && pin ? pin : undefined,
                reminder,
                isArchived,
                isPinned
            });

            if (response.data) {
                getAllNotes();
                onClose();
            }
        } catch (error) {
            if (error.response && error.response.data && error.response.data.message) {
                setError(error.response.data.message);
            }
        }
    }

    const handleAddNote = () => {
        if (!title) {
            setError("Title is required");
            return;
        }
        if (!content) {
            setError("Content is required");
            return;
        }
        if (enablePin && pin.length < 4) {
            setError("PIN must be at least 4 digits");
            return;
        }

        setError("");

        if (type === 'edit') {
            editNote();
        } else {
            addNewNote();
        }
    };

    return (
        <div className='relative p-4 md:p-6 bg-[var(--card-bg)] text-[var(--text-primary)]'>
            <button
                className='w-10 h-10 rounded-full flex items-center justify-center absolute -top-4 -right-4 hover:bg-[var(--bg-primary)] text-[var(--text-secondary)] transition-all duration-200'
                onClick={onClose}
            >
                <MdClose className='text-xl' />
            </button>

            <h2 className='text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center justify-between'>
                {type === 'edit' ? 'Edit Note' : 'Create New Note'}
                {lastSaved && <span className="text-xs font-normal text-[var(--text-secondary)] bg-[var(--bg-primary)] px-2 py-1 rounded">Saved {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
            </h2>

            <div className='flex flex-col gap-4'>
                <div>
                    <label className='input-label'>Title</label>
                    <input
                        type="text"
                        className='input-box text-lg font-bold bg-[var(--bg-primary)]'
                        placeholder='Note Title'
                        value={title}
                        onChange={({ target }) => setTitle(target.value)}
                    />
                </div>

                <div>
                    <div className='flex items-center justify-between mb-1'>
                        <label className='input-label mb-0'>Content</label>
                        <div className='flex bg-[var(--bg-secondary)] rounded-lg p-1 gap-1'>
                            <button
                                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${!isPreview ? 'bg-white shadow text-[var(--primary-color)]' : 'text-[var(--text-secondary)] hover:bg-[var(--card-bg)]'}`}
                                onClick={() => setIsPreview(false)}
                            >
                                Write
                            </button>
                            <button
                                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${isPreview ? 'bg-white shadow text-[var(--primary-color)]' : 'text-[var(--text-secondary)] hover:bg-[var(--card-bg)]'}`}
                                onClick={() => setIsPreview(true)}
                            >
                                Preview
                            </button>
                        </div>
                    </div>

                    {!isPreview ? (
                        <>
                            <div className='bg-[var(--bg-secondary)] border border-[var(--border-color)] border-b-0 rounded-t-lg p-2 flex items-center gap-2'>
                                <button
                                    className='p-1.5 rounded hover:bg-[var(--card-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors'
                                    onClick={() => {
                                        const textarea = document.getElementById('content-textarea');
                                        const start = textarea.selectionStart;
                                        const end = textarea.selectionEnd;
                                        const selectedText = content.substring(start, end);

                                        if (selectedText) {
                                            const newText = content.substring(0, start) + `**${selectedText}**` + content.substring(end);
                                            setContent(newText);
                                        } else {
                                            const newText = content.substring(0, start) + `****` + content.substring(end);
                                            setContent(newText);
                                            setTimeout(() => {
                                                textarea.focus();
                                                textarea.setSelectionRange(start + 2, start + 2);
                                            }, 0);
                                        }
                                    }}
                                    title="Bold"
                                >
                                    <MdFormatBold className='text-lg' />
                                </button>
                                <button
                                    className='p-1.5 rounded hover:bg-[var(--card-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors'
                                    onClick={() => {
                                        const textarea = document.getElementById('content-textarea');
                                        const start = textarea.selectionStart;
                                        const end = textarea.selectionEnd;
                                        const selectedText = content.substring(start, end);

                                        if (selectedText) {
                                            const newText = content.substring(0, start) + `*${selectedText}*` + content.substring(end);
                                            setContent(newText);
                                        } else {
                                            const newText = content.substring(0, start) + `**` + content.substring(end);
                                            setContent(newText);
                                            setTimeout(() => {
                                                textarea.focus();
                                                textarea.setSelectionRange(start + 1, start + 1);
                                            }, 0);
                                        }
                                    }}
                                    title="Italic"
                                >
                                    <MdFormatItalic className='text-lg' />
                                </button>
                                <button
                                    className='p-1.5 rounded hover:bg-[var(--card-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors'
                                    onClick={() => {
                                        const textarea = document.getElementById('content-textarea');
                                        const start = textarea.selectionStart;
                                        const end = textarea.selectionEnd;
                                        // Simple list item
                                        const newText = content.substring(0, start) + `- ` + content.substring(end);
                                        setContent(newText);
                                        setTimeout(() => {
                                            textarea.focus();
                                            textarea.setSelectionRange(start + 2, start + 2);
                                        }, 0);
                                    }}
                                    title="List"
                                >
                                    <MdFormatListBulleted className='text-lg' />
                                </button>
                            </div>
                            <textarea
                                id='content-textarea'
                                className='input-box min-h-[200px] resize-none text-base font-normal bg-[var(--bg-primary)] rounded-t-none border-t-0'
                                placeholder='Start writing... (Markdown supported)'
                                value={content}
                                onChange={({ target }) => setContent(target.value)}
                            />
                        </>
                    ) : (
                        <div className='input-box min-h-[245px] max-h-[400px] overflow-y-auto bg-[var(--bg-primary)] prose dark:prose-invert max-w-none'>
                            {content ? <ReactMarkdown>{content}</ReactMarkdown> : <span className='text-slate-400 italic'>Nothing to preview</span>}
                        </div>
                    )}
                </div>
            </div>

            <div className='mt-5 grid grid-cols-1 md:grid-cols-2 gap-5'>
                <div>
                    <label className='input-label'>Tags (comma separated)</label>
                    <input
                        type="text"
                        className='input-box bg-[var(--bg-primary)]'
                        placeholder='e.g. Work, Meeting, Idea'
                        value={tags.join(', ')}
                        onChange={(e) => setTags(e.target.value.split(',').map(tag => tag.trim()))}
                    />
                </div>

                <div>
                    <label className='input-label'>Reminder</label>
                    <DatePicker
                        selected={reminder}
                        onChange={(date) => setReminder(date)}
                        showTimeSelect
                        dateFormat="Pp"
                        className="input-box bg-[var(--bg-primary)]"
                        placeholderText="Set a reminder date"
                    />
                </div>
            </div>

            <div className='mt-6 p-4 bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)] flex flex-col md:flex-row md:items-center gap-6'>
                <label className='flex items-center gap-3 cursor-pointer group select-none'>
                    <input
                        type="checkbox"
                        className='w-5 h-5 rounded border-[var(--border-color)] text-[var(--primary-color)] focus:ring-[var(--primary-color)]/20 transition-all'
                        checked={enablePin}
                        onChange={() => setEnablePin(!enablePin)}
                    />
                    <span className='text-sm font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors'>
                        {type === 'edit' ? 'Update Security PIN' : 'Secure with PIN'}
                    </span>
                </label>

                <label className='flex items-center gap-3 cursor-pointer group select-none'>
                    <input
                        type="checkbox"
                        className='w-5 h-5 rounded border-[var(--border-color)] text-[var(--primary-color)] focus:ring-[var(--primary-color)]/20 transition-all'
                        checked={isArchived}
                        onChange={() => setIsArchived(!isArchived)}
                    />
                    <span className='text-sm font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors'>
                        {type === 'edit' ? 'Unarchive Note' : 'Archive Note'}
                    </span>
                </label>

                <label className='flex items-center gap-3 cursor-pointer group select-none'>
                    <input
                        type="checkbox"
                        className='w-5 h-5 rounded border-[var(--border-color)] text-[var(--primary-color)] focus:ring-[var(--primary-color)]/20 transition-all'
                        checked={isPinned}
                        onChange={() => setIsPinned(!isPinned)}
                    />
                    <span className='text-sm font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors'>
                        Pin to Top
                    </span>
                </label>
            </div>

            {enablePin && (
                <div className='mt-4 animate-scale-in p-4 bg-[var(--primary-color)]/5 rounded-xl border border-[var(--primary-color)]/20'>
                    <label className='input-label text-[var(--primary-color)]'>Security PIN</label>
                    <input
                        type="password"
                        className='input-box w-[200px] text-center tracking-[0.5em] font-bold text-lg border-[var(--primary-color)]/30 focus:border-[var(--primary-color)] text-[var(--text-primary)] placeholder-[var(--text-secondary)]/50'
                        placeholder='****'
                        value={pin}
                        onChange={(e) => setPin(e.target.value)}
                        maxLength={4}
                    />
                    <p className='text-[11px] text-[var(--primary-color)] mt-2 font-medium'>Enter a 4-digit PIN to lock this note.</p>
                </div>
            )}

            {error && <div className='mt-4 p-3 bg-red-500/10 text-red-500 text-sm font-medium rounded-lg border border-red-500/20 flex items-center gap-2 animate-pulse'>
                <span className='w-1.5 h-1.5 rounded-full bg-red-500'></span>
                {error}
            </div>}

            <div className='flex justify-end mt-8'>
                <button
                    className='btn-primary px-8 text-base shadow-lg shadow-[var(--primary-color)]/20'
                    onClick={handleAddNote}
                >
                    {type === 'edit' ? 'Save Changes' : 'Create Note'}
                </button>
            </div>
        </div>
    );
};

export default AddEditNotes;
