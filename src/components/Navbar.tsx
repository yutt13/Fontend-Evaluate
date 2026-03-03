import React, { useState } from 'react';
import { User, LogOut, ChevronDown, Award } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

interface NavbarProps {
    userRole?: 'ADMIN' | 'EVALUATOR' | 'EVALUATEE' | null;
    userName?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ userRole, userName }) => {
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        // Clear tokens logic goes here
        navigate('/login');
    };

    const getRoleBadgeColor = (role: string) => {
        switch (role) {
            case 'ADMIN': return 'bg-red-100 text-[var(--theme-red)]';
            case 'EVALUATOR': return 'bg-blue-100 text-[var(--theme-blue)]';
            case 'EVALUATEE': return 'bg-slate-100 text-slate-800';
            default: return 'bg-slate-100 text-slate-800';
        }
    };

    return (
        <nav className="bg-[var(--theme-blue)] text-white shadow-md sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to={userRole ? "/home" : "/login"} className="flex-shrink-0 flex items-center gap-2 hover:opacity-90 transition-opacity">
                            <Award className="h-8 w-8 text-white" />
                            <span className="font-bold text-xl tracking-tight hidden sm:block">
                                ระบบประเมินผลบุคลากร
                            </span>
                            <span className="font-bold text-xl tracking-tight sm:hidden">
                                PES
                            </span>
                        </Link>
                    </div>

                    <div className="flex items-center gap-4 md:gap-6">
                        {userRole ? (
                            <>
                                {userRole === 'ADMIN' && (
                                    <Link to="/admin/evaluations" className="text-sm font-medium hover:text-white/80 transition-colors hidden md:block bg-white/10 px-3 py-1.5 rounded-md">
                                        จัดการข้อมูลการประเมิน
                                    </Link>
                                )}
                                {userRole === 'EVALUATOR' && (
                                    <Link to="/evaluator/evaluations" className="text-sm font-medium hover:text-white/80 transition-colors hidden md:block bg-white/10 px-3 py-1.5 rounded-md">
                                        แบบประเมินที่รับผิดชอบ
                                    </Link>
                                )}
                                {userRole === 'EVALUATEE' && (
                                    <Link to="/me/evaluations" className="text-sm font-medium hover:text-white/80 transition-colors hidden md:block bg-white/10 px-3 py-1.5 rounded-md">
                                        ส่งผลงานประเมิน
                                    </Link>
                                )}
                                <div className="relative z-50">
                                    <button
                                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                                        className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/10 transition-colors focus:outline-none"
                                    >
                                        <div className="hidden md:flex flex-col items-end">
                                            <span className="text-sm font-medium">{userName}</span>
                                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full mt-0.5 ${getRoleBadgeColor(userRole)}`}>
                                                {userRole}
                                            </span>
                                        </div>
                                        <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center border border-white/30">
                                            <User className="h-4 w-4 text-white" />
                                        </div>
                                        <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isMenuOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    {isMenuOpen && (
                                        <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 divide-y divide-slate-100 py-1 animate-in slide-in-from-top-2 duration-200">
                                            <div className="px-4 py-3 md:hidden">
                                                <p className="text-sm text-slate-900 font-medium truncate">{userName}</p>
                                                <p className="text-xs text-slate-500 truncate mt-1">{userRole}</p>
                                            </div>
                                            <div>
                                                <button
                                                    onClick={handleLogout}
                                                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-[var(--theme-red)] hover:bg-slate-50 transition-colors"
                                                >
                                                    <LogOut className="h-4 w-4" />
                                                    ออกจากระบบ
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center gap-2 text-sm font-medium">
                                <Link to="/login" className="px-4 py-2 hover:bg-white/10 rounded-md transition-colors">
                                    เข้าสู่ระบบ
                                </Link>
                                <Link to="/register" className="px-4 py-2 bg-[var(--theme-blue-light)] hover:bg-blue-400 rounded-md transition-colors shadow-sm">
                                    ลงทะเบียน
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};
