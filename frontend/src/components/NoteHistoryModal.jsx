import React, { useEffect, useState } from 'react';
import axiosInstance from "../utils/axiosInstance";
import { MdClose, MdRestore, MdHistory } from "react-icons/md";
import moment from "moment";
import { toast } from "react-toastify";

const NoteHistoryModal = ({ noteId, onClose, getAllNotes }) => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchHistory();
    }, [noteId]);

    const fetchHistory = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get(`/notes/${noteId}/history`);
            if (response.data) {
                setHistory(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch history", error);
            toast.error("Failed to load history");
        } finally {
            setLoading(false);
        }
    };

    const handleRestore = async (historyId) => {
        if (!window.confirm("Are you sure you want to restore this version? Current content will be saved as a new history entry.")) return;

        try {
            await axiosInstance.put(`/notes/${noteId}/restore-version/${historyId}`);
            toast.success("Note restored successfully");
            getAllNotes();
            onClose();
        } catch (error) {
            console.error("Restoration failed", error);
            toast.error("Failed to restore version");
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-[var(--card-bg)] rounded-2xl shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col border border-[var(--border-color)] animate-scale-in">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-[var(--border-color)]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                            <MdHistory className="text-xl" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-[var(--text-primary)]">Version History</h3>
                            <p className="text-xs text-[var(--text-secondary)]">View and restore previous versions</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-[var(--bg-primary)] rounded-full text-[var(--text-secondary)] transition-colors">
                        <MdClose className="text-xl" />
                    </button>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                    {loading ? (
                        <div className="flex justify-center p-8">
                            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    ) : history.length === 0 ? (
                        <div className="text-center p-8 text-[var(--text-secondary)]">
                            No history found for this note.
                        </div>
                    ) : (
                        history.map((item) => (
                            <div key={item._id} className="group p-4 rounded-xl border border-[var(--border-color)] hover:border-indigo-500/50 hover:shadow-lg transition-all bg-[var(--bg-primary)]/50">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <p className="text-xs font-bold text-indigo-500 mb-1">
                                            {moment(item.editedAt).format('MMM Do YYYY, h:mm a')}
                                        </p>
                                        <h4 className="font-semibold text-[var(--text-primary)] text-sm">{item.title}</h4>
                                    </div>
                                    <button
                                        onClick={() => handleRestore(item._id)}
                                        className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <MdRestore /> Restore
                                    </button>
                                </div>
                                <p className="text-sm text-[var(--text-secondary)] line-clamp-3 bg-[var(--card-bg)] p-3 rounded-lg border border-[var(--border-color)]">
                                    {item.content}
                                </p>
                                <div className="mt-2 flex gap-2">
                                    {item.tags.map((tag, idx) => (
                                        <span key={idx} className="text-[10px] px-2 py-0.5 rounded-md bg-[var(--bg-secondary)] text-[var(--text-secondary)]">#{tag}</span>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default NoteHistoryModal;
