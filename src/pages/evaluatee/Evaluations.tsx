import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../../components/Card';
import { Activity, FileText } from 'lucide-react';
import { Button } from '../../components/Button';
import api from '../../services/api';

export const EvaluateeEvaluations: React.FC = () => {
    const navigate = useNavigate();
    const [assignments, setAssignments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchMyEvaluations = async () => {
            try {
                const res = await api.get('/me/evaluations'); // Backend returns assignments where user is evaluatee
                setAssignments(res.data);
            } catch (error) {
                console.error("Failed to fetch evaluatee evaluations", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchMyEvaluations();
    }, []);

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 tracking-tight">หน้าการประเมินของฉัน</h1>
            </div>

            <Card className="overflow-hidden border border-slate-200">
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200">
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-700 w-20">ลำดับ</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-700">ชื่อการประเมิน</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-700 w-1/4">ชื่อผู้ประเมิน</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-slate-700 w-40 text-center">ดูรายละเอียด</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={4} className="py-12 text-center text-slate-500">กำลังโหลดข้อมูล...</td>
                                    </tr>
                                ) : assignments.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="py-16 text-center">
                                            <Activity className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                                            <p className="text-slate-500 mt-1">ยังไม่มีการประเมินที่ถูกมอบหมาย</p>
                                        </td>
                                    </tr>
                                ) : (
                                    assignments.map((assign, index) => (
                                        <tr key={assign.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4 text-slate-500">{index + 1}</td>
                                            <td className="px-6 py-4 font-medium text-slate-800">
                                                {assign.evaluation?.title}
                                            </td>
                                            <td className="px-6 py-4 text-slate-600">
                                                {assign.evaluator?.name || '-'}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => navigate(`/me/evaluations/${assign.id}`)}
                                                    className="w-full flex items-center justify-center gap-2 group"
                                                >
                                                    <FileText size={16} className="text-[var(--theme-blue)] group-hover:text-white" />
                                                    ดูรายละเอียด
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
