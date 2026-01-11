import React, { useState } from 'react';
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";

const PasswordInput = ({ value, onChange, placeholder }) => {
    const [isShowPassword, setIsShowPassword] = useState(false);

    const toggleShowPassword = () => {
        setIsShowPassword(!isShowPassword);
    };

    return (
        <div className='flex items-center bg-[var(--bg-primary)] border border-[var(--border-color)] px-5 rounded mb-3 focus-within:ring-2 focus-within:ring-[var(--primary-color)]/20 transition-all'>
            <input
                value={value}
                onChange={onChange}
                type={isShowPassword ? "text" : "password"}
                placeholder={placeholder || "Password"}
                className='w-full text-sm bg-transparent py-3 mr-3 rounded outline-none text-[var(--text-primary)] placeholder-[var(--text-secondary)]'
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
    );
};

export default PasswordInput;
