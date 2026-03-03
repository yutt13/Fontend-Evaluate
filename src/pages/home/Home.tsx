import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent } from '../../components/Card';
import { Users, FileText, ClipboardList, TrendingUp, Award } from 'lucide-react';
import api from '../../services/api';

export const Home: React.FC = () => {
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        const fetchStats = async () => {
            try {
                if (user?.role === 'ADMIN') {
                    // Admin sees total evaluations, evaluators, evaluatees
                    const res = await api.get('/stats/admin');
                    setStats(res.data);
                } else if (user?.role === 'EVALUATOR') {
                    // Evaluator sees assigned evaluatees count
                    const res = await api.get('/stats/evaluator');
                    setStats(res.data);
                } else if (user?.role === 'EVALUATEE') {
                    // Evaluatee sees received evaluations
                    const res = await api.get('/stats/evaluatee');
                    setStats(res.data);
                }
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
            }
        };
        fetchStats();
    }, [user, isAuthenticated, navigate]);

    if (!user) return null;

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">ภาพรวมหน้าหลัก</h1>
                    <p className="text-slate-500 mt-1">
                        ยินดีต้อนรับกลับมา, <span className="font-semibold text-slate-700">{user.name}</span>
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Admin Cards */}
                {user.role === 'ADMIN' && (
                    <>
                        <Card className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-[var(--theme-blue)]" onClick={() => navigate('/admin/evaluations')}>
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500">จำนวนการประเมินทั้งหมด</p>
                                        <h3 className="text-3xl font-bold text-slate-800 mt-2">{stats?.totalEvaluations || 0}</h3>
                                    </div>
                                    <div className="p-3 bg-blue-50 rounded-lg">
                                        <FileText className="w-6 h-6 text-[var(--theme-blue)]" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-l-4 border-l-purple-500">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500">จำนวน EVALUATOR</p>
                                        <h3 className="text-3xl font-bold text-slate-800 mt-2">{stats?.totalEvaluators || 0}</h3>
                                    </div>
                                    <div className="p-3 bg-purple-50 rounded-lg">
                                        <Users className="w-6 h-6 text-purple-600" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-l-4 border-l-green-500">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500">จำนวน EVALUATEE</p>
                                        <h3 className="text-3xl font-bold text-slate-800 mt-2">{stats?.totalEvaluatees || 0}</h3>
                                    </div>
                                    <div className="p-3 bg-green-50 rounded-lg">
                                        <Users className="w-6 h-6 text-green-600" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </>
                )}

                {/* Evaluator Cards */}
                {user.role === 'EVALUATOR' && (
                    <Card className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-[var(--theme-blue)]" onClick={() => navigate('/evaluator/evaluations')}>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">จำนวนการประเมินที่ได้รับมอบหมาย</p>
                                    <h3 className="text-3xl font-bold text-slate-800 mt-2">{stats?.assignedCount || 0}</h3>
                                </div>
                                <div className="p-3 bg-blue-50 rounded-lg">
                                    <ClipboardList className="w-6 h-6 text-[var(--theme-blue)]" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Evaluatee Cards */}
                {user.role === 'EVALUATEE' && (
                    <Card className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-[var(--theme-blue)]" onClick={() => navigate('/me/evaluations')}>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">จำนวนรายการประเมินที่ได้รับมอบหมาย</p>
                                    <h3 className="text-3xl font-bold text-slate-800 mt-2">{stats?.evaluationsCount || 0}</h3>
                                </div>
                                <div className="p-3 bg-blue-50 rounded-lg">
                                    <TrendingUp className="w-6 h-6 text-[var(--theme-blue)]" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Activity or Info section could go here */}
            <Card className="mt-8 border-none shadow-sm bg-blue-50">
                <CardContent className="p-6 relative overflow-hidden">
                    <div className="relative z-10 w-full md:w-2/3">
                        <h3 className="text-lg font-bold text-[var(--theme-blue)] mb-2">ระบบประเมินผลบุคลากร</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            ไปยังหน้าใช้งานที่เกี่ยวข้องโดยใช้เมนูด้านบนหรือการ์ดด้านบน กรุณาทำการประเมินให้เสร็จสิ้นตามกำหนดเวลา
                        </p>
                    </div>
                    <Award className="absolute -right-8 -bottom-8 w-48 h-48 text-blue-100/50 transform -rotate-12" />
                </CardContent>
            </Card>
        </div>
    );
};
