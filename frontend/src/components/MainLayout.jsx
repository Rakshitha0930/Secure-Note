import React from 'react';
import Sidebar from './Sidebar';

const MainLayout = ({ children, userInfo }) => {
    return (
        <div className='flex min-h-screen bg-[var(--bg-primary)] transition-colors duration-300'>
            {/* Sidebar - Fixed width on Desktop */}
            <Sidebar userInfo={userInfo} />

            {/* Main Content Area */}
            <div className='flex-1 flex flex-col min-w-0 md:ml-0 transition-all duration-300'>
                <main className='flex-1 p-4 md:p-8 overflow-y-auto h-screen'>
                    {children}
                </main>
            </div>
        </div>
    );
};

export default MainLayout;
