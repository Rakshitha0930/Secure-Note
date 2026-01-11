import React, { useEffect, useState } from 'react';
import MainLayout from '../components/MainLayout';
import axiosInstance from '../utils/axiosInstance';
import { useNavigate } from 'react-router-dom';

const LoginHistory = () => {
    const [history, setHistory] = useState([]);
    const [userInfo, setUserInfo] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (userInfo) {
            setUserInfo(userInfo);
            getHistory();
        } else {
            navigate('/login');
        }
    }, [navigate]);

    const getHistory = async () => {
        try {
            const response = await axiosInstance.get('/auth/history');
            if (response.data) {
                setHistory(response.data);
            }
        } catch (error) {
            console.log("An unexpected error occurred. Please try again.");
        }
    };

    return (

        <MainLayout userInfo={userInfo}>
            <div className='max-w-6xl mx-auto'>
                <h2 className='text-3xl font-bold text-[var(--text-primary)] mb-6 drop-shadow-sm'>
                    Login History
                </h2>

                <div className='bg-[var(--card-bg)] rounded-xl overflow-hidden shadow-sm border border-[var(--border-color)]'>
                    <div className='overflow-x-auto'>
                        <table className='w-full text-left border-collapse'>
                            <thead className='bg-[var(--bg-secondary)] text-[var(--text-secondary)] uppercase text-xs font-semibold tracking-wider'>
                                <tr>
                                    <th className='p-4 border-b border-[var(--border-color)]'>Date & Time</th>
                                    <th className='p-4 border-b border-[var(--border-color)]'>IP Address</th>
                                    <th className='p-4 border-b border-[var(--border-color)]'>Device / Browser</th>
                                </tr>
                            </thead>
                            <tbody className='text-sm divide-y divide-[var(--border-color)]'>
                                {history.length > 0 ? history.map((item) => (
                                    <tr key={item._id} className='hover:bg-[var(--bg-secondary)] transition-colors duration-150 group'>
                                        <td className='p-4 text-[var(--text-primary)] font-medium'>
                                            {new Date(item.loginAt).toLocaleString()}
                                        </td>
                                        <td className='p-4 text-[var(--text-secondary)] font-mono'>{item.ipAddress}</td>
                                        <td className='p-4 text-[var(--text-secondary)] truncate max-w-xs' title={item.userAgent}>
                                            {item.userAgent}
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="3" className='p-8 text-center text-[var(--text-secondary)] italic'>
                                            No login history found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
};

export default LoginHistory;
