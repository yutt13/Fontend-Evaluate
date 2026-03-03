import React, { forwardRef } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className = '', label, error, ...props }, ref) => {
        return (
            <div className="w-full">
                {label && (
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                        {label}
                    </label>
                )}
                <input
                    className={`flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--theme-blue-light)] focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50 transition-shadow ${error ? 'border-[var(--theme-red-light)] focus:ring-[var(--theme-red-light)]' : ''
                        } ${className}`}
                    ref={ref}
                    {...props}
                />
                {error && <p className="mt-1 text-sm text-[var(--theme-red-light)]">{error}</p>}
            </div>
        );
    }
);

Input.displayName = 'Input';
