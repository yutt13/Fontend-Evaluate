import React from 'react';

interface ProgressBarProps {
    value: number; // 0-100
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    showLabel?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
    value,
    size = 'sm',
    className = '',
    showLabel = false
}) => {
    const percent = Math.min(100, Math.max(0, value));

    const heightClass = {
        sm: 'h-2',
        md: 'h-3',
        lg: 'h-4'
    }[size];

    // Make the bar color change based on progress
    let colorClass = 'bg-[var(--theme-blue-light)]';
    if (percent >= 100) {
        colorClass = 'bg-green-500';
    } else if (percent < 30) {
        colorClass = 'bg-[var(--theme-red-light)]';
    } else if (percent < 70) {
        colorClass = 'bg-yellow-500';
    }

    return (
        <div className={`w-full ${className}`}>
            {showLabel && (
                <div className="flex justify-between items-center mb-1 text-xs font-medium text-slate-700">
                    <span>Progress</span>
                    <span>{Math.round(percent)}%</span>
                </div>
            )}
            <div className={`w-full bg-slate-200 rounded-full overflow-hidden ${heightClass}`}>
                <div
                    className={`${heightClass} ${colorClass} transition-all duration-500 ease-out`}
                    style={{ width: `${percent}%` }}
                />
            </div>
        </div>
    );
};
