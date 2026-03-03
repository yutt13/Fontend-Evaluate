import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', onClick, ...props }) => {
    return (
        <div
            className={`bg-white rounded-xl shadow-[0_2px_10px_rgb(0,0,0,0.06)] overflow-hidden ${className}`}
            onClick={onClick}
            {...props}
        >
            {children}
        </div>
    );
};

export const CardHeader: React.FC<CardProps> = ({ children, className = '' }) => {
    return (
        <div className={`flex flex-col space-y-1.5 p-6 border-b border-slate-100 ${className}`}>
            {children}
        </div>
    );
};

export const CardTitle: React.FC<CardProps> = ({ children, className = '' }) => {
    return (
        <h3 className={`font-semibold leading-none tracking-tight text-lg text-slate-800 ${className}`}>
            {children}
        </h3>
    );
};

export const CardContent: React.FC<CardProps> = ({ children, className = '' }) => {
    return (
        <div className={`p-6 pt-4 ${className}`}>
            {children}
        </div>
    );
};
