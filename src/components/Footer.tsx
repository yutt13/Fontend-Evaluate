import React from 'react';

export const Footer: React.FC = () => {
    return (
        <footer className="bg-[var(--theme-blue)] text-white mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="text-sm text-slate-200">
                        &copy; {new Date().getFullYear()} ระบบประเมินผลบุคลากร สงวนลิขสิทธิ์
                    </div>
                    <div className="text-sm text-slate-300">
                        ออกแบบสำหรับประเมินผลบุคลากรภายใน
                    </div>
                </div>
            </div>
        </footer>
    );
};
