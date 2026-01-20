import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance';
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";
import { MdPersonAdd } from 'react-icons/md';

const SignUp = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [isShowPassword, setIsShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSignUp = async (e) => {
        e.preventDefault();
        if (!name || !email || !password) {
            setError("Please fill in all fields");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const response = await axiosInstance.post('/auth/register', { name, email, password });
            if (response.data && response.data.token) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('userInfo', JSON.stringify(response.data));
                navigate('/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || "An unexpected error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className='flex items-center justify-center h-screen bg-cover bg-center relative' style={{ backgroundImage: "url('https://images.unsplash.com/photo-1497864149936-d7741f1203b5?q=80&w=2069&auto=format&fit=crop')" }}>
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />

            <div className='w-[90%] md:w-[450px] bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 md:p-12 shadow-2xl relative z-10 animate-fade-in-up'>
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-500/30">
                        <MdPersonAdd className="text-3xl text-white" />
                    </div>
                    <h4 className='text-3xl font-bold text-white mb-2'>Create Account</h4>
                    <p className='text-gray-300 text-sm'>Join securely to start taking notes</p>
                </div>

                <form onSubmit={handleSignUp} className="space-y-4">
                    <div>
                        <input
                            type="text"
                            placeholder='Full Name'
                            className='w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all font-medium text-sm'
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <div>
                        <input
                            type="text"
                            placeholder='Email Address'
                            className='w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all font-medium text-sm'
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className='relative'>
                        <input
                            type={isShowPassword ? "text" : "password"}
                            placeholder='Password'
                            className='w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all font-medium text-sm'
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <button
                            type="button"
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                            onClick={() => setIsShowPassword(!isShowPassword)}
                        >
                            {isShowPassword ? <FaRegEye size={18} /> : <FaRegEyeSlash size={18} />}
                        </button>
                    </div>

                    {error && <div className='bg-red-500/20 border border-red-500/50 text-red-200 text-xs py-2 px-3 rounded-lg text-center animate-pulse flex items-center justify-center gap-2'>
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span> {error}
                    </div>}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className='w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-600/30 transform transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center mt-2'
                    >
                        {isLoading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Sign Up"}
                    </button>

                    <p className='text-sm text-center text-gray-300 mt-4'>
                        Already have an account?{" "}
                        <Link to='/login' className='font-semibold text-white hover:underline decoration-indigo-400 decoration-2 underline-offset-4'>
                            Login
                        </Link>
                    </p>
                </form>
            </div>

            <div className="absolute bottom-6 text-white/40 text-xs font-medium">
                &copy; 2024 SecureNote. All rights reserved.
            </div>
        </div>
    );
};

export default SignUp;
