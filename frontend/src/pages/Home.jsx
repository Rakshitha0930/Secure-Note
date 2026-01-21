import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import MainLayout from '../components/MainLayout';
import NoteCard from '../components/NoteCard';
import { MdAdd, MdClose, MdGridView, MdViewList, MdFilterList } from 'react-icons/md';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import AddEditNotes from '../components/AddEditNotes';
import ViewNoteModal from '../components/ViewNoteModal';
import UnlockNoteModal from '../components/UnlockNoteModal';
import DeleteModal from '../components/DeleteModal';
import NoteHistoryModal from '../components/NoteHistoryModal';
import Modal from 'react-modal';
import axiosInstance from '../utils/axiosInstance';
import { useNavigate } from 'react-router-dom';

const Home = ({ type = 'all' }) => {
    // State
    const [openAddEditModal, setOpenAddEditModal] = useState({ isShown: false, type: 'add', data: null });
    const [openUnlockModal, setOpenUnlockModal] = useState({ isShown: false, noteId: null });
    const [openDeleteModal, setOpenDeleteModal] = useState({ isShown: false, data: null });
    const [openViewModal, setOpenViewModal] = useState({ isShown: false, data: null });
    const [openHistoryModal, setOpenHistoryModal] = useState({ isShown: false, noteId: null });

    // Data & UI State
    const [allNotes, setAllNotes] = useState([]);
    const [userInfo, setUserInfo] = useState(null);
    const [isSearch, setIsSearch] = useState(false);
    const [filterType, setFilterType] = useState('all'); // 'all', 'locked'
    const [isLoading, setIsLoading] = useState(false);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
    const [pendingAction, setPendingAction] = useState(null);

    const navigate = useNavigate();

    // Initial Load
    useEffect(() => {
        const _userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (_userInfo) {
            setUserInfo(_userInfo);
            getAllNotes();
        } else {
            navigate('/login');
        }

    }, [navigate]);

    // In-App Reminder Poll
    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            // Check for potential reminders in the next minute or recently passed
            // Only alert if we haven't alerted for this note in this session (simplified) or check time window
            // Since backend handles 'isReminded', here we just show if it's visually close.
            // Better: Just check if reminder matches current minute.

            allNotes.forEach(note => {
                if (note.reminder && !note.isReminded) {
                    const reminderDate = new Date(note.reminder);
                    // Check if reminder is within the last minute (so we don't spam old ones)
                    const diff = now - reminderDate;
                    if (diff > 0 && diff < 60000) { // Just passed within 1 min
                        toast.info(`🔔 Reminder: ${note.title}`, {
                            position: "top-right",
                            autoClose: 10000,
                        });
                        // Optimistically update to avoid double toast in this session
                        // Ideally, backend update should sync, but this is a quick UI feedback.
                    }
                }
            });
        }, 30000); // Check every 30s

        return () => clearInterval(interval);
    }, [allNotes]);

    // Data Fetching
    const getAllNotes = async (query = '') => {
        try {
            setIsLoading(true);
            let url = query ? `/notes?query=${query}` : '/notes';
            if (type === 'archive') {
                url = query ? `/notes/archive?query=${query}` : '/notes/archive';
            }
            const response = await axiosInstance.get(url);
            if (response.data) {
                setAllNotes(response.data);
            }
        } catch (error) {
            console.log("An unexpected error occurred. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    // Filtering
    const getDisplayNotes = () => {
        let notes = allNotes;
        if (type === 'pinned') notes = notes.filter(note => note.isPinned);
        if (filterType === 'locked') notes = notes.filter(note => note.isProtected);
        return notes;
    };

    // Search
    const onSearchNote = async (query) => {
        setIsSearch(!!query);
        getAllNotes(query);
    };

    const handleClearSearch = () => {
        setIsSearch(false);
        getAllNotes("");
    };

    // Actions
    const handleNoteAction = (actionType, note) => {
        if (note.isProtected) {
            setPendingAction({ type: actionType, note });
            setOpenUnlockModal({ isShown: true, noteId: note._id });
        } else {
            performAction(actionType, note);
        }
    };

    const performAction = (actionType, note) => {
        if (actionType === 'view') setOpenViewModal({ isShown: true, data: note });
        else if (actionType === 'edit') setOpenAddEditModal({ isShown: true, data: note, type: 'edit' });
        else if (actionType === 'delete') setOpenDeleteModal({ isShown: true, data: note });
        else if (actionType === 'history') setOpenHistoryModal({ isShown: true, noteId: note._id });
    };

    const handleUnlockSuccess = (unlockedNote) => {
        setAllNotes(prev => prev.map(n => n._id === unlockedNote._id ? { ...unlockedNote, isProtected: false } : n));
        if (pendingAction && pendingAction.note._id === unlockedNote._id) {
            performAction(pendingAction.type, { ...unlockedNote, isProtected: false });
            setPendingAction(null);
        }
    };

    const performDelete = async (note) => {
        try {
            await axiosInstance.delete(`/notes/${note._id}`);
            toast.success("Note moved to trash");
            getAllNotes();
        } catch (error) {
            console.log("Unexpected error");
            toast.error("Failed to delete note");
        }
    };

    const updateIsArchived = async (note) => {
        try {
            const newStatus = !note.isArchived;
            await axiosInstance.put(`/notes/${note._id}`, { isArchived: newStatus });
            toast.success(newStatus ? "Note archived" : "Note unarchived");
            getAllNotes();
        } catch (error) {
            toast.error("Failed to update note status");
        }
    };

    const displayNotes = getDisplayNotes();

    return (
        <MainLayout userInfo={userInfo}>
            <div className='max-w-7xl mx-auto'>
                {/* Header & Controls */}
                <div className='sticky top-0 z-20 bg-[var(--bg-primary)]/80 backdrop-blur-md py-4 -mx-6 px-6 mb-6 transition-all'>
                    <div className='flex flex-col md:flex-row items-center justify-between gap-4'>
                        <div>
                            <h1 className='text-3xl font-bold text-[var(--text-primary)] tracking-tight'>
                                {type === 'pinned' ? 'Pinned Notes' : (type === 'archive' ? 'Archived Notes' : (filterType === 'locked' ? 'Locked Notes' : 'My Notes'))}
                            </h1>
                            <p className='text-[var(--text-secondary)] text-sm font-medium mt-1'>
                                {displayNotes.length} {displayNotes.length === 1 ? 'note' : 'notes'} found
                            </p>
                        </div>

                        <div className='flex items-center gap-3 w-full md:w-auto'>
                            {/* Search */}
                            <div className='flex-1 md:w-80 relative group'>
                                <FaMagnifyingGlass className='absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] group-focus-within:text-[var(--primary-color)] transition-colors' />
                                <input
                                    type="text"
                                    placeholder='Search notes...'
                                    className='w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] text-sm rounded-xl pl-10 pr-10 py-2.5 outline-none focus:border-[var(--primary-color)] focus:ring-2 focus:ring-indigo-500/10 transition-all shadow-sm'
                                    onChange={(e) => onSearchNote(e.target.value)}
                                />
                                {isSearch && (
                                    <MdClose
                                        className='absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-red-500 cursor-pointer'
                                        onClick={handleClearSearch}
                                    />
                                )}
                            </div>

                            {/* View Toggle */}
                            <div className='flex items-center bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl p-1 shadow-sm'>
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-[var(--bg-primary)] text-[var(--primary-color)] shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                                >
                                    <MdGridView />
                                </button>
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-[var(--bg-primary)] text-[var(--primary-color)] shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                                >
                                    <MdViewList />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Filters & Add Button */}
                    <div className='flex items-center justify-between mt-6'>
                        <div className='flex items-center gap-2'>
                            {(type !== 'pinned' && type !== 'archive') && (
                                <>
                                    <button
                                        onClick={() => setFilterType('all')}
                                        className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all border ${filterType === 'all'
                                            ? 'bg-[var(--primary-color)] text-white border-transparent shadow-lg shadow-indigo-500/20'
                                            : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:bg-[var(--bg-primary)]'
                                            }`}
                                    >
                                        All
                                    </button>
                                    <button
                                        onClick={() => setFilterType('locked')}
                                        className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all border ${filterType === 'locked'
                                            ? 'bg-[var(--primary-color)] text-white border-transparent shadow-lg shadow-indigo-500/20'
                                            : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:bg-[var(--bg-primary)]'
                                            }`}
                                    >
                                        Locked
                                    </button>
                                </>
                            )}
                        </div>

                        {type !== 'archive' && (
                            <button
                                onClick={() => setOpenAddEditModal({ isShown: true, type: 'add', data: null })}
                                className='btn-primary flex items-center gap-2'
                            >
                                <MdAdd size={20} /> <span className="hidden sm:inline">Create Note</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Notes Grid/List */}
                {displayNotes.length > 0 ? (
                    <div className={viewMode === 'grid'
                        ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-fade-in-up pb-8'
                        : 'flex flex-col gap-4 animate-fade-in-up pb-8 max-w-4xl mx-auto'
                    }>
                        {displayNotes.map((note) => (
                            <NoteCard
                                key={note._id}
                                title={note.title}
                                date={note.createdAt}
                                content={note.isProtected ? "Locked Note" : note.content}
                                tags={note.tags}
                                isPinned={note.isPinned}
                                isProtected={note.isProtected}
                                isArchived={note.isArchived}
                                onEdit={() => handleNoteAction('edit', note)}
                                onDelete={() => handleNoteAction('delete', note)}
                                onPinNote={() => { }}
                                onArchive={() => updateIsArchived(note)}
                                onHistory={() => handleNoteAction('history', note)}
                                onClick={() => handleNoteAction('view', note)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className='flex flex-col items-center justify-center py-20 animate-scale-in'>
                        <div className='w-24 h-24 bg-[var(--bg-secondary)] rounded-full flex items-center justify-center mb-6 shadow-xl shadow-[var(--shadow-sm)] border border-[var(--border-color)]'>
                            <MdAdd className='text-4xl text-[var(--text-primary)] opacity-20' />
                        </div>
                        <h3 className='text-xl font-bold text-[var(--text-primary)]'>It's quiet here</h3>
                        <p className='text-[var(--text-secondary)] mt-2 max-w-xs mx-auto text-center'>
                            Create your first note to get started. It will appear here.
                        </p>
                    </div>
                )}
            </div>

            {/* Mobile FAB */}
            <button
                className='md:hidden fixed right-6 bottom-6 w-14 h-14 rounded-full bg-[var(--primary-color)] text-white shadow-xl flex items-center justify-center z-50 hover:scale-110 active:scale-95 transition-all'
                onClick={() => setOpenAddEditModal({ isShown: true, type: 'add', data: null })}
            >
                <MdAdd className='text-2xl' />
            </button>

            {/* Modals */}
            <Modal
                isOpen={openAddEditModal.isShown}
                onRequestClose={() => { }}
                style={{
                    overlay: { backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', zIndex: 1000 },
                }}
                className="w-[95%] md:w-[600px] max-h-[80vh] glass-effect rounded-2xl mx-auto mt-14 p-0 overflow-hidden ring-1 ring-white/20 shadow-2xl focus:outline-none animate-scale-in flex flex-col"
                ariaHideApp={false}
            >
                <AddEditNotes
                    type={openAddEditModal.type}
                    noteData={openAddEditModal.data}
                    onClose={() => setOpenAddEditModal({ isShown: false, type: 'add', data: null })}
                    getAllNotes={getAllNotes}
                />
            </Modal>

            <ViewNoteModal
                isShown={openViewModal.isShown}
                noteData={openViewModal.data}
                onClose={() => setOpenViewModal({ isShown: false, data: null })}
                onEdit={(note) => { setOpenViewModal({ isShown: false, data: null }); handleNoteAction('edit', note); }}
                onDelete={(note) => { setOpenViewModal({ isShown: false, data: null }); handleNoteAction('delete', note); }}
            />

            <UnlockNoteModal
                isShown={openUnlockModal.isShown}
                noteId={openUnlockModal.noteId}
                onClose={() => { setOpenUnlockModal({ isShown: false, noteId: null }); setPendingAction(null); }}
                onUnlock={handleUnlockSuccess}
            />

            <DeleteModal
                isOpen={openDeleteModal.isShown}
                onRequestClose={() => { setOpenDeleteModal({ isShown: false, data: null }); setPendingAction(null); }}
                onDelete={() => { performDelete(openDeleteModal.data); setOpenDeleteModal({ isShown: false, data: null }); }}
            />

            {openHistoryModal.isShown && (
                <NoteHistoryModal
                    noteId={openHistoryModal.noteId}
                    onClose={() => setOpenHistoryModal({ isShown: false, noteId: null })}
                    getAllNotes={getAllNotes}
                />
            )}
        </MainLayout >
    );
};

export default Home;
