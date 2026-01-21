import React, { useEffect, useState } from 'react';
import MainLayout from '../components/MainLayout';
import axiosInstance from '../utils/axiosInstance';
import { useNavigate } from 'react-router-dom';
import { MdRestore, MdDeleteForever, MdTimer } from 'react-icons/md';
import { toast } from 'react-toastify';
import moment from 'moment';

const Trash = () => {
    const [trashNotes, setTrashNotes] = useState([]);
    const [userInfo, setUserInfo] = useState(null);
    const [tick, setTick] = useState(0); // For countdown updates
    const navigate = useNavigate();

    useEffect(() => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (userInfo) {
            setUserInfo(userInfo);
            getTrashNotes();
        } else {
            navigate('/login');
        }
    }, [navigate]);

    useEffect(() => {
        const interval = setInterval(() => {
            setTick(prev => prev + 1);
        }, 60000); // UI update every minute
        return () => clearInterval(interval);
    }, []);

    const getTrashNotes = async () => {
        try {
            const response = await axiosInstance.get('/notes/trash');
            if (response.data) {
                setTrashNotes(response.data);
            }
        } catch (error) {
            console.log("An unexpected error occurred. Please try again.");
        }
    };

    const restoreNote = async (id) => {
        try {
            await axiosInstance.put(`/notes/restore/${id}`);
            getTrashNotes();
        } catch (error) {
            console.log("Failed to restore note");
        }
    };

    const deleteForever = async (id) => {
        if (window.confirm("Are you sure you want to permanently delete this note?")) {
            try {
                await axiosInstance.delete(`/notes/permanent/${id}`);
                getTrashNotes();
            } catch (error) {
                console.log("Failed to delete note");
            }
        }
    };

    const deleteAllNotes = async () => {
        if (window.confirm("Are you sure you want to permanently delete ALL notes in trash? This cannot be undone.")) {
            try {
                const response = await axiosInstance.delete("/notes/trash");
                if (response.data && !response.data.error) {
                    getTrashNotes();
                    toast.success("Trash emptied successfully");
                }
            } catch (error) {
                console.log("An unexpected error occurred. Please try again.");
                toast.error("Failed to empty trash");
            }
        }
    };

    return (
        <MainLayout userInfo={userInfo}>
            <div className='max-w-6xl mx-auto'>
                <div className='mb-8 flex items-center justify-between'>
                    <div>
                        <h2 className='text-3xl font-bold text-[var(--text-primary)] flex items-center gap-3'>
                            <MdDeleteForever className='opacity-80' /> Trash
                        </h2>
                        <p className='text-[var(--text-secondary)] mt-2 font-medium'>
                            Notes are permanently deleted after 7 days.
                        </p>
                    </div>
                    {trashNotes.length > 0 && (
                        <button
                            onClick={deleteAllNotes}
                            className='flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-all font-medium border border-red-500/20 shadow-sm hover:shadow-red-500/20'
                        >
                            <MdDeleteForever className='text-lg' />
                            Empty Trash
                        </button>
                    )}
                </div>

                {trashNotes.length === 0 ? (
                    <div className='flex flex-col items-center justify-center py-24 text-center opacity-60'>
                        <div className='w-20 h-20 bg-[var(--bg-secondary)] rounded-full flex items-center justify-center mb-6 shadow-sm'>
                            <MdDeleteForever className='text-4xl text-[var(--text-secondary)]' />
                        </div>
                        <h3 className='text-xl font-bold text-[var(--text-primary)]'>Trash is empty</h3>
                        <p className='text-[var(--text-secondary)] mt-1'>No deleted notes found.</p>
                    </div>
                ) : (
                    <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-fade-in'>
                        {trashNotes.map((note) => (
                            <div key={note._id} className='bg-[var(--card-bg)] rounded-xl p-5 border border-[var(--border-color)] hover:shadow-lg transition-all duration-300 group relative'>
                                <div className='flex items-center justify-between mb-3'>
                                    <h6 className='text-lg font-bold text-[var(--text-primary)] decoration-2 decoration-red-400/50 line-through line-clamp-1'>
                                        {note.title}
                                    </h6>
                                    <span className='text-xs text-[var(--text-secondary)] bg-[var(--bg-primary)] px-2 py-1 rounded-md border border-[var(--border-color)] font-mono'>
                                        {new Date(note.deletedAt).toLocaleDateString()}
                                    </span>
                                </div>

                                {note.deletedAt && (
                                    <div className='flex items-center gap-1.5 text-[10px] font-bold text-red-500 mb-2 uppercase tracking-wide bg-red-500/5 px-2 py-1 rounded-md border border-red-500/10 w-fit'>
                                        <MdTimer size={14} />
                                        Permanently deletes {moment(note.deletedAt).add(7, 'days').fromNow()}
                                    </div>
                                )}
                                <p className='text-sm text-[var(--text-secondary)] mt-3 line-clamp-3 leading-6 opacity-70 min-h-[60px]'>
                                    {note.content}
                                </p>

                                <div className='flex items-center justify-end gap-3 mt-5 pt-3 border-t border-[var(--border-color)] opacity-60 group-hover:opacity-100 transition-opacity'>
                                    <button
                                        className='p-2 rounded-full hover:bg-[var(--success-color)]/10 text-[var(--success-color)] transition-colors'
                                        onClick={() => restoreNote(note._id)}
                                        title="Restore"
                                    >
                                        <MdRestore className='text-xl' />
                                    </button>
                                    <button
                                        className='p-2 rounded-full hover:bg-[var(--danger-color)]/10 text-[var(--danger-color)] transition-colors'
                                        onClick={() => deleteForever(note._id)}
                                        title="Delete Permanently"
                                    >
                                        <MdDeleteForever className='text-xl' />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </MainLayout>
    );
};

export default Trash;
