import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axiosInstance';
import Navbar from '../components/Navbar';

import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";

const SignUp = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [isShowPassword, setIsShowPassword] = useState(false);
    const navigate = useNavigate();

    const toggleShowPassword = () => {
        setIsShowPassword(!isShowPassword);
    };

    const handleSignUp = async (e) => {
        e.preventDefault();
        try {
            const response = await axiosInstance.post('/auth/register', {
                name,
                email,
                password
            });

            if (response.data && response.data.token) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('userInfo', JSON.stringify(response.data));
                navigate('/dashboard');
            }
        } catch (err) {
            if (err.response && err.response.data && err.response.data.message) {
                setError(err.response.data.message);
            } else {
                setError("An unexpected error occurred. Please try again.");
            }
        }
    };

    return (
        <div className='flex items-center justify-center min-h-screen bg-[var(--bg-secondary)] relative overflow-hidden'>
            <div className='w-96 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-10 shadow-xl relative z-10 animate-fade-in-up'>
                <form onSubmit={handleSignUp}>
                    <h4 className='text-3xl font-bold mb-8 text-[var(--text-primary)] text-center tracking-wide'>Create Account</h4>

                    <div className="flex flex-col gap-4">
                        <input
                            type="text"
                            placeholder='Name'
                            className='input-box bg-[var(--bg-primary)]'
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />

                        <input
                            type="text"
                            placeholder='Email'
                            className='input-box bg-[var(--bg-primary)]'
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />

                        <div className='flex items-center bg-[var(--bg-primary)] border border-[var(--border-color)] rounded px-3 mb-2 focus-within:ring-2 focus-within:ring-[var(--primary-color)]/20 transition-all'>
                            <input
                                type={isShowPassword ? "text" : "password"}
                                placeholder='Password'
                                className='w-full text-sm bg-transparent outline-none py-2 text-[var(--text-primary)] placeholder-[var(--text-secondary)]'
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            {isShowPassword ? (
                                <FaRegEye
                                    size={22}
                                    className="text-[var(--text-secondary)] cursor-pointer hover:text-[var(--primary-color)] transition-colors"
                                    onClick={() => toggleShowPassword()}
                                />
                            ) : (
                                <FaRegEyeSlash
                                    size={22}
                                    className="text-[var(--text-secondary)] cursor-pointer hover:text-[var(--primary-color)] transition-colors"
                                    onClick={() => toggleShowPassword()}
                                />
                            )}
                        </div>
                    </div>

                    {error && <p className='text-red-500 text-xs pb-1 font-medium bg-red-100 dark:bg-red-900/30 p-2 rounded mt-2'>{error}</p>}

                    <button type="submit" className='btn-primary mt-4 w-full'>
                        SIGN UP
                    </button>

                    <p className='text-sm text-center mt-6 text-[var(--text-secondary)]'>
                        Already have an account?{" "}
                        <Link to='/login' className='font-medium text-[var(--primary-color)] underline hover:opacity-80 transition-opacity'>
                            Login
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default SignUp;
