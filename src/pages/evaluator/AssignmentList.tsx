import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '../../components/Card';
import { ProgressBar } from '../../components/ProgressBar';
import { Button } from '../../components/Button';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import api from '../../services/api';

export const EvaluatorAssignmentList: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [evaluation, setEvaluation] = useState<any>(null);
    const [evaluatees, setEvaluatees] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchEvaluatees = async () => {
            try {
                // Fetch specific evaluation details and the list of assigned evaluatees for the current evaluator
                const res = await api.get(`/evaluator/evaluations/${id}/assignments`);
                setEvaluation(res.data.evaluation);
                setEvaluatees(res.data.assignments);
            } catch (error) {
                console.error("Failed to load evaluatees list", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchEvaluatees();
    }, [id]);

    if (isLoading) return <div className="text-center p-12">Loading...</div>;

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-4 mb-2">
                <button
                    onClick={() => navigate('/evaluator/evaluations')}
                    className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-600"
                >
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">{evaluation?.title}</h1>
                    <p className="text-slate-500 mt-1">กรุณาเลือกรายชื่อผู้รับการประเมินเพื่อดำเนินการ</p>
                </div>
            </div>

            <Card className="overflow-hidden shadow-sm border border-slate-200 border-t-4 border-t-[var(--theme-blue)]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="px-6 py-4 text-sm font-semibold text-slate-700 w-16">ลำดับ</th>
                                <th className="px-6 py-4 text-sm font-semibold text-slate-700 w-1/3">ชื่อผู้รับการประเมิน</th>
                                <th className="px-6 py-4 text-sm font-semibold text-slate-700">ความคืบหน้า</th>
                                <th className="px-6 py-4 text-sm font-semibold text-slate-700 text-center w-48">สถานะการประเมิน</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {evaluatees.map((assign, index) => {
                                const isCompleted = assign.progress === 100;

                                return (
                                    <tr key={assign.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 text-slate-500">{index + 1}</td>
                                        <td className="px-6 py-4 font-medium text-slate-800">
                                            <div>{assign.evaluatee?.name}</div>
                                            <div className="text-xs text-slate-400 font-normal mt-0.5">{assign.evaluatee?.department?.name || 'ไม่มีแผนก'}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-full max-w-[150px]">
                                                    <ProgressBar value={assign.progress} size="md" />
                                                </div>
                                                <span className="text-xs font-semibold text-slate-600">{assign.completedItems}/{assign.totalItems}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {isCompleted ? (
                                                <button
                                                    onClick={() => navigate(`/evaluator/assignment/${assign.id}/result`)}
                                                    className="inline-flex items-center justify-center gap-1.5 text-green-600 font-medium text-sm hover:underline cursor-pointer bg-green-50 px-3 py-1.5 rounded-md w-full"
                                                >
                                                    <CheckCircle size={16} /> ประเมินเสร็จสิ้น
                                                </button>
                                            ) : (
                                                <Button
                                                    onClick={() => navigate(`/evaluator/assignment/${assign.id}`)}
                                                    className="w-full flex items-center justify-center gap-2"
                                                >
                                                    เริ่มการประเมิน
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}

                            {evaluatees.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="py-12 text-center text-slate-500">ไม่มีรายชื่อผู้รับการประเมินที่ระบุไว้</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};
