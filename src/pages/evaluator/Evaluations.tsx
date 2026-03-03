import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Badge } from '../../components/Badge';
import { ClipboardList, ArrowRight } from 'lucide-react';
import api from '../../services/api';

export const EvaluatorEvaluations: React.FC = () => {
    const navigate = useNavigate();
    const [evaluations, setEvaluations] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchAssignedEvals = async () => {
            try {
                const res = await api.get('/evaluator/evaluations'); // Backend returns distinct evaluations the user is part of
                setEvaluations(res.data);
            } catch (error) {
                console.error("Failed to fetch evaluator evaluations", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchAssignedEvals();
    }, []);

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 tracking-tight">รายการประเมินที่ได้รับมอบหมาย</h1>
                <p className="text-slate-500 mt-1">รายการแบบประเมินที่คุณได้รับสิทธิ์ให้เป็นผู้ประเมิน</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap table-auto">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="px-6 py-4 font-medium text-slate-600 w-24 text-center">ลำดับ</th>
                                <th className="px-6 py-4 font-medium text-slate-600">ชื่อการประเมิน</th>
                                <th className="px-6 py-4 font-medium text-slate-600 w-48 text-center">จัดการคู่ประเมิน</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={3} className="px-6 py-12 text-center text-slate-500">
                                        กำลังโหลดข้อมูลการประเมิน...
                                    </td>
                                </tr>
                            ) : evaluations.length === 0 ? (
                                <tr>
                                    <td colSpan={3} className="px-6 py-16 text-center text-slate-500">
                                        <div className="flex flex-col items-center justify-center">
                                            <ClipboardList className="w-12 h-12 text-slate-300 mb-3" />
                                            <h3 className="text-lg font-medium text-slate-700">ยังไม่มีแบบประเมิน</h3>
                                            <p className="text-slate-500 mt-1">คุณยังไม่ได้รับมอบหมายให้ประเมินในขณะนี้</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                evaluations.map((evalItem, index) => (
                                    <tr key={evalItem.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 text-center text-slate-500">{index + 1}</td>
                                        <td className="px-6 py-4 text-slate-800 font-medium">
                                            <div className="flex items-center gap-2">
                                                {evalItem.title}
                                                <Badge variant={evalItem.status === 'OPEN' ? 'success' : 'default'} className="text-[10px] px-1.5 py-0 h-4">
                                                    {evalItem.status}
                                                </Badge>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <button
                                                onClick={() => navigate(`/evaluator/evaluations/${evalItem.id}`)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-[var(--theme-blue)] hover:bg-[var(--theme-blue)] hover:text-white rounded-md transition-colors text-xs font-medium border border-blue-100 shadow-sm"
                                            >
                                                <ArrowRight size={14} /> จัดการคู่ประเมิน
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
