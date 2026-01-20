import React from 'react';
import Sidebar from './Sidebar';

const MainLayout = ({ children, userInfo }) => {
    return (
        <div className='flex h-screen bg-[var(--bg-primary)] overflow-hidden transition-colors duration-300'>
            {/* Sidebar - Fixed width */}
            <Sidebar userInfo={userInfo} />

            {/* Main Content Area */}
            <div className='flex-1 flex flex-col min-w-0 overflow-hidden relative'>
                {/* Background Decoration (Optional) */}
                <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-[var(--primary-light)]/20 to-transparent pointer-events-none" />

                <main className='flex-1 p-6 md:p-10 overflow-y-auto scroll-smooth relative z-10'>
                    {children}
                </main>
            </div>
        </div>
    );
};

export default MainLayout;
