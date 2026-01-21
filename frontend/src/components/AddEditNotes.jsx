import React, { useState, useEffect, useRef } from 'react';
import { MdClose, MdFormatBold, MdFormatItalic, MdFormatListBulleted, MdSave, MdAccessTime, MdLabel, MdLock, MdPushPin, MdArchive, MdUnarchive, MdTimer } from 'react-icons/md';
import ReactMarkdown from 'react-markdown';
import axiosInstance from '../utils/axiosInstance';
import DatePicker from "react-datepicker";
import { toast } from 'react-toastify';
import "react-datepicker/dist/react-datepicker.css";

const AddEditNotes = ({ noteData, type, getAllNotes, onClose }) => {
    const [title, setTitle] = useState(noteData?.title || '');
    const [content, setContent] = useState(noteData?.content || '');
    const [tags, setTags] = useState(noteData?.tags || []);
    const [tagInput, setTagInput] = useState('');

    // Security & Options
    const [pin, setPin] = useState('');
    const [reminder, setReminder] = useState(noteData?.reminder ? new Date(noteData.reminder) : null);
    const [enablePin, setEnablePin] = useState(noteData?.isProtected || false);
    const [isPinned, setIsPinned] = useState(noteData?.isPinned || false);

    const [isArchived, setIsArchived] = useState(noteData?.isArchived || false);
    const [expiration, setExpiration] = useState(noteData?.expiresAt ? new Date(noteData.expiresAt) : null);
    const [expirationOption, setExpirationOption] = useState(noteData?.expiresAt ? 'custom' : 'none'); // none, 1h, 24h, 7d, custom

    const [error, setError] = useState(null);
    const [lastSaved, setLastSaved] = useState(null);
    const [isPreview, setIsPreview] = useState(false);

    const textareaRef = useRef(null);

    // Auto-save logic
    useEffect(() => {
        if (type === 'edit' && noteData?._id && (title || content)) {
            const timeoutId = setTimeout(() => {
                handleAutoSave();
            }, 3000);
            return () => clearTimeout(timeoutId);
        }
    }, [title, content, tags, pin, reminder, isArchived, isPinned]);

    const handleAutoSave = async () => {
        try {
            await axiosInstance.put('/notes/' + noteData._id, {
                title, content, tags, pin: enablePin && pin ? pin : undefined, reminder, isArchived, isPinned, expiresAt: expiration
            });
            setLastSaved(new Date());
        } catch (err) {
            console.error("Auto-save failed", err);
        }
    };

    const handleSave = async () => {
        if (!title.trim()) { setError("Title is required"); return; }
        if (!content.trim()) { setError("Content is required"); return; }
        if (enablePin && pin.length < 4) { setError("PIN must be 4 digits"); return; }

        setError("");
        try {
            const payload = { title, content, tags, pin: enablePin ? pin : (type === 'add' ? null : undefined), reminder, isArchived, isPinned, expiresAt: expiration };
            let response;

            if (type === 'edit') {
                response = await axiosInstance.put('/notes/' + noteData._id, payload);
            } else {
                response = await axiosInstance.post('/notes', payload);
            }

            if (response.data) {
                getAllNotes();
                onClose();
                toast.success(type === 'edit' ? "Note updated" : "Note created");
            }
        } catch (error) {
            if (error.response?.data?.message) {
                setError(error.response.data.message);
            } else {
                setError("Something went wrong");
            }
        }
    };

    const insertMarkdown = (format) => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = content.substring(start, end);
        let newText = content;
        let newCursorPos = start;

        // If text is selected -> Wrap it.
        // If NO text selected -> Just insert the marker (acts as toggle start/end).

        if (format === 'bold') {
            const before = content.substring(start - 2, start);
            const after = content.substring(start, start + 2);

            if (selectedText) {
                newText = content.substring(0, start) + `**${selectedText}**` + content.substring(end);
                newCursorPos = start + 2 + selectedText.length + 2;
            } else if (before === '**' && after === '**') {
                // Toggle OFF: Jump out of the empty bold marker
                newCursorPos = start + 2;
            } else {
                // Toggle ON: Insert empty bold marker
                newText = content.substring(0, start) + `****` + content.substring(end);
                newCursorPos = start + 2;
            }
        } else if (format === 'italic') {
            const before = content.substring(start - 1, start);
            const after = content.substring(start, start + 1);

            if (selectedText) {
                newText = content.substring(0, start) + `*${selectedText}*` + content.substring(end);
                newCursorPos = start + 1 + selectedText.length + 1;
            } else if (before === '*' && after === '*') {
                newCursorPos = start + 1;
            } else {
                newText = content.substring(0, start) + `*` + content.substring(end); // Changed from `**` to `*`
                newCursorPos = start + 1;
            }
        } else if (format === 'list') {
            newText = content.substring(0, start) + `\n- ` + content.substring(end);
            newCursorPos = start + 3;
        }

        setContent(newText);
        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(newCursorPos, newCursorPos);
        }, 0);
    };

    const handleAddTag = (e) => {
        if (e.key === 'Enter' && tagInput.trim()) {
            e.preventDefault();
            if (!tags.includes(tagInput.trim())) setTags([...tags, tagInput.trim()]);
            setTagInput('');
        }
    };

    const removeTag = (tagToRemove) => {
        setTags(tags.filter(tag => tag !== tagToRemove));
    };

    const handleExpirationChange = (option) => {
        setExpirationOption(option);
        const now = new Date();
        if (option === '1h') {
            setExpiration(new Date(now.getTime() + 60 * 60 * 1000));
        } else if (option === '24h') {
            setExpiration(new Date(now.getTime() + 24 * 60 * 60 * 1000));
        } else if (option === '7d') {
            setExpiration(new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000));
        } else if (option === 'none') {
            setExpiration(null);
        }
        // custom is handled by date picker
    };

    return (
        <div className='flex flex-col flex-1 min-h-0 bg-[var(--card-bg)] text-[var(--text-primary)]'>
            {/* Header */}
            <div className='flex items-center justify-between p-4 md:p-6 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/50 backdrop-blur-md sticky top-0 z-10'>
                <div className="flex items-center gap-2">
                    <button onClick={onClose} className='p-2 -ml-2 rounded-full hover:bg-[var(--bg-primary)] text-[var(--text-secondary)] transition-colors'>
                        <MdClose className='text-2xl' />
                    </button>
                    <h2 className='text-lg font-bold text-[var(--text-primary)]'>
                        {type === 'edit' ? 'Edit Note' : 'New Note'}
                    </h2>
                    {lastSaved && <span className="text-[10px] font-medium text-[var(--text-secondary)] bg-[var(--bg-primary)] px-2 py-0.5 rounded-full border border-[var(--border-color)] ml-2 animate-fade-in-up">Saved {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
                </div>

                <div className='flex items-center gap-2'>
                    <button className={`btn-icon ${isPinned ? 'text-[var(--primary-color)] bg-[var(--primary-color)]/10' : ''}`} onClick={() => setIsPinned(!isPinned)} title="Pin Note">
                        <MdPushPin />
                    </button>
                    <button className={`btn-icon ${isArchived ? 'text-[var(--primary-color)] bg-[var(--primary-color)]/10' : ''}`} onClick={() => setIsArchived(!isArchived)} title="Archive Note">
                        {isArchived ? <MdUnarchive /> : <MdArchive />}
                    </button>
                    <button className='btn-primary px-4 py-1.5' onClick={handleSave}>
                        <MdSave className="mr-1 text-lg" /> Save
                    </button>
                </div>
            </div>

            {/* Content Scrollable Area */}
            <div className='flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar'>
                <div className="max-w-3xl mx-auto space-y-6">
                    {/* Title */}
                    <input
                        type="text"
                        className='w-full bg-transparent text-3xl font-bold text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none leading-relaxed'
                        placeholder='Note Title'
                        value={title}
                        onChange={({ target }) => setTitle(target.value)}
                        autoFocus
                    />

                    {/* Toolbar & Editor */}
                    <div className='flex flex-col min-h-[400px]'>
                        <div className='flex items-center justify-between border-b border-[var(--border-color)] pb-2 mb-4'>
                            <div className='flex items-center gap-1'>
                                <button onClick={() => setIsPreview(false)} className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${!isPreview ? 'bg-[var(--bg-primary)] text-[var(--primary-color)]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-primary)]'}`}>Write</button>
                                <button onClick={() => setIsPreview(true)} className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${isPreview ? 'bg-[var(--bg-primary)] text-[var(--primary-color)]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-primary)]'}`}>Preview</button>
                            </div>

                            {!isPreview && (
                                <div className='flex items-center gap-1 bg-[var(--bg-primary)] p-1 rounded-lg border border-[var(--border-color)]'>
                                    <button onClick={() => insertMarkdown('bold')} className='p-1.5 hover:bg-[var(--card-bg)] rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)]' title="Bold"><MdFormatBold /></button>
                                    <button onClick={() => insertMarkdown('italic')} className='p-1.5 hover:bg-[var(--card-bg)] rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)]' title="Italic"><MdFormatItalic /></button>
                                    <button onClick={() => insertMarkdown('list')} className='p-1.5 hover:bg-[var(--card-bg)] rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)]' title="List"><MdFormatListBulleted /></button>
                                </div>
                            )}
                        </div>

                        {isPreview ? (
                            <div className='prose dark:prose-invert max-w-none flex-1'>
                                <ReactMarkdown>{content || '*No content to preview*'}</ReactMarkdown>
                            </div>
                        ) : (
                            <textarea
                                ref={textareaRef}
                                className='w-full flex-1 bg-transparent resize-none outline-none text-base leading-relaxed text-[var(--text-primary)] placeholder-[var(--text-muted)] min-h-[300px]'
                                placeholder='Start writing here...'
                                value={content}
                                onChange={({ target }) => setContent(target.value)}
                            />
                        )}
                    </div>

                    {/* Meta Fields */}
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-[var(--divider-color)]'>
                        <div>
                            <label className='input-label flex items-center gap-2'><MdLabel /> Tags</label>
                            <div className='flex flex-wrap gap-2 mb-2'>
                                {tags.map((tag, index) => (
                                    <span key={index} className='px-2.5 py-1 rounded-md bg-[var(--primary-color)]/10 text-[var(--primary-color)] text-xs font-semibold flex items-center gap-1'>
                                        {tag}
                                        <MdClose className='cursor-pointer hover:text-red-500' onClick={() => removeTag(tag)} />
                                    </span>
                                ))}
                            </div>
                            <input
                                type="text"
                                className='input-box text-sm py-2'
                                placeholder='Add a tag and press Enter'
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={handleAddTag}
                            />
                        </div>

                        <div>
                            <label className='input-label flex items-center gap-2'><MdAccessTime /> Reminder</label>
                            <DatePicker
                                selected={reminder}
                                onChange={(date) => setReminder(date)}
                                showTimeSelect
                                dateFormat="Pp"
                                className="input-box text-sm py-2 w-full"
                                placeholderText="Set reminder"
                                wrapperClassName="w-full"
                                autoComplete="off"
                            />
                        </div>
                    </div>

                    {/* Expiration (Self-Destruct) */}
                    <div className='pt-6 border-t border-[var(--divider-color)] mt-6'>
                        <label className='input-label flex items-center gap-2 mb-3'><MdTimer className="text-red-500" /> Self-Destruct Timer (Auto-delete)</label>
                        <div className='flex flex-wrap items-center gap-2'>
                            {['none', '1h', '24h', '7d', 'custom'].map((opt) => (
                                <button
                                    key={opt}
                                    onClick={() => handleExpirationChange(opt)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${expirationOption === opt
                                        ? 'bg-red-500 text-white border-red-500 shadow-lg shadow-red-500/20'
                                        : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:border-red-400'
                                        }`}
                                >
                                    {opt === 'none' ? 'Off' : opt === 'custom' ? 'Custom' : opt.toUpperCase()}
                                </button>
                            ))}
                        </div>

                        {(expirationOption !== 'none' || expiration) && (
                            <div className='mt-3 flex items-center gap-2 p-3 bg-red-500/5 border border-red-500/20 rounded-xl'>
                                <DatePicker
                                    selected={expiration}
                                    onChange={(date) => { setExpiration(date); setExpirationOption('custom'); }}
                                    showTimeSelect
                                    dateFormat="Pp"
                                    minDate={new Date()}
                                    className="bg-transparent text-sm text-[var(--text-primary)] outline-none font-medium w-full cursor-pointer"
                                    placeholderText="Select destruction time"
                                />
                                <span className='text-xs text-red-500 font-bold whitespace-nowrap'>
                                    {expiration ? 'Destroys on this date' : 'Select Date'}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Security */}
                    <div className='pt-2'>
                        <div className={`p-4 rounded-xl border transition-all ${enablePin ? 'bg-[var(--primary-color)]/5 border-[var(--primary-color)]/30' : 'bg-[var(--bg-primary)] border-[var(--border-color)]'}`}>
                            <label className='flex items-center justify-between cursor-pointer'>
                                <div className='flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]'>
                                    <MdLock className={enablePin ? 'text-[var(--primary-color)]' : 'text-[var(--text-muted)]'} />
                                    Password Protection
                                </div>
                                <div className={`w-10 h-5 rounded-full transition-colors relative ${enablePin ? 'bg-[var(--primary-color)]' : 'bg-slate-300 dark:bg-slate-600'}`}>
                                    <input type="checkbox" className="hidden" checked={enablePin} onChange={() => setEnablePin(!enablePin)} />
                                    <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${enablePin ? 'translate-x-5' : 'translate-x-0'}`} />
                                </div>
                            </label>

                            {enablePin && (
                                <div className='mt-3 animate-fade-in-up'>
                                    <input
                                        type="password"
                                        className='input-box text-center tracking-[0.3em] font-bold'
                                        placeholder='Enter 4-digit PIN'
                                        value={pin}
                                        onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                        autoComplete="new-password"
                                    />
                                    <p className='text-xs text-[var(--text-secondary)] mt-1.5 text-center'>
                                        Your note will be encrypted with this PIN.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {error && <div className='p-3 bg-red-500/10 text-red-500 text-sm font-medium rounded-lg text-center animate-pulse'>
                        {error}
                    </div>}
                </div>
            </div>
        </div>
    );
};

export default AddEditNotes;
