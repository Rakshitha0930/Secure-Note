import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import MainLayout from '../components/MainLayout';
import NoteCard from '../components/NoteCard';
import { MdAdd, MdClose } from 'react-icons/md';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import AddEditNotes from '../components/AddEditNotes';
import ViewNoteModal from '../components/ViewNoteModal';
import UnlockNoteModal from '../components/UnlockNoteModal';
import DeleteModal from '../components/DeleteModal';
import Modal from 'react-modal';
import axiosInstance from '../utils/axiosInstance';
import { useNavigate } from 'react-router-dom';

const Home = ({ type = 'all' }) => {
    const [openAddEditModal, setOpenAddEditModal] = useState({
        isShown: false,
        type: 'add',
        data: null,
    });

    const [openUnlockModal, setOpenUnlockModal] = useState({
        isShown: false,
        noteId: null,
    });

    const [openDeleteModal, setOpenDeleteModal] = useState({
        isShown: false,
        data: null,
    });

    const [allNotes, setAllNotes] = useState([]);
    const [userInfo, setUserInfo] = useState(null);
    const [isSearch, setIsSearch] = useState(false);
    const [filterType, setFilterType] = useState('all'); // 'all', 'locked'
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (userInfo) {
            setUserInfo(userInfo);
            getAllNotes();
        } else {
            navigate('/login');
        }
    }, [navigate]);

    // Effect to handle prop changes (e.g. navigation to /pinned)
    useEffect(() => {
        if (type === 'pinned') {
            // When visiting /pinned, we might want to filter locally or fetch differently
            // For now, let's keep filterType sync for UI consistency if we want
            // But 'pinned' is a URL route, 'locked' is a toggle.
        }
    }, [type]);

    const getAllNotes = async (query = '') => {
        try {
            setIsLoading(true);
            const url = query ? `/notes?query=${query}` : '/notes';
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

    // Filter Logic
    const getDisplayNotes = () => {
        let notes = allNotes;

        // 1. Filter by Route (Pinned)
        if (type === 'pinned') {
            notes = notes.filter(note => note.isPinned);
        }

        // 2. Filter by Toggle (Locked)
        if (filterType === 'locked') {
            notes = notes.filter(note => note.isProtected);
        }

        return notes;
    };

    // Search Handlers
    const onSearchNote = async (query) => {
        setIsSearch(!!query);
        getAllNotes(query);
    };

    const handleClearSearch = () => {
        setIsSearch(false);
        getAllNotes("");
    };

    // Note Action Handlers
    const [openViewModal, setOpenViewModal] = useState({
        isShown: false,
        data: null
    });

    // Track what action triggered the unlock requirement
    const [pendingAction, setPendingAction] = useState(null); // { type: 'edit'|'delete'|'view', note: noteObj }

    // Unified Handler for Actions (View, Edit, Delete)
    const handleNoteAction = (actionType, note) => {
        // If protected and locked (content is masked or explicitly check protected flag)
        // Checking note.content === "" or similar is a bit fragile if note is actually empty.
        // Better: rely on isProtected. If isProtected is true, we assume it's locked unless we have a "isUnlocked" flag locally?
        // Actually, the backend returns masked content for locked notes.
        // If we just unlocked it, we updated 'allNotes' with the unmasked version, but we didn't change isProtected to false in DB, just in local state?
        // In handleUnlockSuccess we did: { ...unlockedNote, isProtected: false }
        // So checking note.isProtected should be sufficient to know if it requires unlock.

        if (note.isProtected) {
            setPendingAction({ type: actionType, note });
            setOpenUnlockModal({ isShown: true, noteId: note._id });
        } else {
            performAction(actionType, note);
        }
    };

    const performAction = (actionType, note) => {
        if (actionType === 'view') {
            setOpenViewModal({ isShown: true, data: note });
        } else if (actionType === 'edit') {
            setOpenAddEditModal({ isShown: true, data: note, type: 'edit' });
        } else if (actionType === 'delete') {
            setOpenDeleteModal({ isShown: true, data: note });
        }
    };

    const handleUnlockSuccess = (unlockedNote) => {
        // Update the list with unlocked note
        setAllNotes(prev => prev.map(n => n._id === unlockedNote._id ? { ...unlockedNote, isProtected: false } : n));

        // Resume pending action if any
        if (pendingAction && pendingAction.note._id === unlockedNote._id) {
            // Use the unlocked note data for the action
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

    const displayNotes = getDisplayNotes();

    return (
        <MainLayout userInfo={userInfo}>
            <div className='max-w-6xl mx-auto'>
                {/* Header Section */}
                <div className='flex flex-col md:flex-row items-center justify-between gap-6 mb-8'>
                    <div className='w-full md:w-auto text-center md:text-left'>
                        <h1 className='text-3xl font-bold text-[var(--text-primary)]'>
                            {type === 'pinned' ? 'Pinned Notes' : (filterType === 'locked' ? 'Locked Notes' : 'My Notes')}
                        </h1>
                        <p className='text-[var(--text-secondary)] mt-2 font-medium'>
                            {displayNotes.length} notes found
                        </p>
                    </div>

                    {/* Search Bar */}
                    <div className='w-full md:w-[400px] bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl px-4 py-2 flex items-center shadow-sm focus-within:ring-2 focus-within:ring-[var(--primary-color)]/20 transition-all'>
                        {/* ... search input ... */}
                        <FaMagnifyingGlass className='text-[var(--text-secondary)] mr-3 text-lg' />
                        <input
                            type="text"
                            placeholder='Search by title or content...'
                            className='w-full bg-transparent outline-none text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 py-1'
                            onChange={(e) => onSearchNote(e.target.value)}
                        />
                        {isSearch && (
                            <MdClose
                                className='text-[var(--text-secondary)] hover:text-[var(--danger-color)] cursor-pointer text-xl ml-2'
                                onClick={handleClearSearch}
                            />
                        )}
                    </div>
                </div>

                {/* Filters & Actions */}
                <div className='flex flex-wrap items-center justify-between gap-4 mb-8'>
                    <div className='flex items-center gap-2'>
                        {/* Only show filters on main Dashboard, not /pinned route to avoid confusion or keep simpler */}
                        {type !== 'pinned' && (
                            <>
                                <button
                                    onClick={() => setFilterType('all')}
                                    className={`px-4 py-1.5 rounded-full text-xs font-bold shadow-sm transition-all border ${filterType === 'all'
                                        ? 'bg-[var(--primary-color)] text-white border-transparent'
                                        : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:bg-[var(--border-color)]/50'
                                        }`}
                                >
                                    All Notes
                                </button>
                                <button
                                    onClick={() => setFilterType('locked')}
                                    className={`px-4 py-1.5 rounded-full text-xs font-bold shadow-sm transition-all border ${filterType === 'locked'
                                        ? 'bg-[var(--primary-color)] text-white border-transparent'
                                        : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:bg-[var(--border-color)]/50'
                                        }`}
                                >
                                    Locked
                                </button>
                            </>
                        )}
                    </div>

                    <button
                        onClick={() => setOpenAddEditModal({ isShown: true, type: 'add', data: null })}
                        className='btn-primary flex items-center gap-2 shadow-lg shadow-indigo-500/20'
                    >
                        <MdAdd className='text-xl' /> Create Note
                    </button>
                </div>

                {/* Notes Grid */}
                {displayNotes.length > 0 ? (
                    <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-fade-in-up'>
                        {displayNotes.map((note) => (
                            <NoteCard
                                key={note._id}
                                title={note.title}
                                date={note.createdAt}
                                content={note.isProtected ? "Locked Note" : note.content}
                                tags={note.tags}
                                isPinned={note.isPinned}
                                isProtected={note.isProtected}
                                onEdit={() => handleNoteAction('edit', note)}
                                onDelete={() => handleNoteAction('delete', note)}
                                onPinNote={() => { }}
                                onClick={() => handleNoteAction('view', note)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className='flex flex-col items-center justify-center py-24 text-center'>
                        <div className='w-20 h-20 bg-[var(--bg-secondary)] rounded-full flex items-center justify-center mb-6 shadow-sm'>
                            <MdAdd className='text-4xl text-[var(--text-secondary)] opacity-50' />
                        </div>
                        <h3 className='text-xl font-bold text-[var(--text-primary)]'>It's quiet here</h3>
                        <p className='text-[var(--text-secondary)] mt-2 max-w-xs mx-auto'>
                            Start by creating your first secure note to see it appear here.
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

            <Modal
                isOpen={openAddEditModal.isShown}
                onRequestClose={() => { }}
                style={{
                    overlay: { backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(5px)' },
                }}
                contentLabel=""
                className="w-[90%] md:w-[600px] max-h-[90vh] glass-effect rounded-3xl mx-auto mt-14 p-8 overflow-y-auto ring-1 ring-white/20 shadow-2xl focus:outline-none animate-scale-in"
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
                onEdit={(note) => {
                    setOpenViewModal({ isShown: false, data: null });
                    handleNoteAction('edit', note);
                }}
                onDelete={(note) => {
                    setOpenViewModal({ isShown: false, data: null });
                    handleNoteAction('delete', note);
                }}
            />

            <UnlockNoteModal
                isShown={openUnlockModal.isShown}
                noteId={openUnlockModal.noteId}
                onClose={() => {
                    setOpenUnlockModal({ isShown: false, noteId: null });
                    setPendingAction(null);
                }}
                onUnlock={handleUnlockSuccess}
            />

            <DeleteModal
                isOpen={openDeleteModal.isShown}
                onRequestClose={() => {
                    setOpenDeleteModal({ isShown: false, data: null });
                    setPendingAction(null);
                }}
                onDelete={() => {
                    performDelete(openDeleteModal.data);
                    setOpenDeleteModal({ isShown: false, data: null }); // Close modal only after delete logic call? Actually delete logic is async.
                    // But performDelete handles api call.
                }}
            />
        </MainLayout>
    );
};

export default Home;
