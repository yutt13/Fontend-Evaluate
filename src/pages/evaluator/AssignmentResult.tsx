import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../../components/Card';
import { ProgressBar } from '../../components/ProgressBar';
import { Badge } from '../../components/Badge';
import { ArrowLeft, Download, CheckCircle, XCircle, BarChart3, Star, Percent } from 'lucide-react';
import api from '../../services/api';
import Swal from 'sweetalert2';

export const EvaluatorAssignmentResult: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [assignment, setAssignment] = useState<any>(null);
    const [topics, setTopics] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get(`/evaluator/assignments/${id}`);
                setAssignment(res.data.assignment);
                setTopics(res.data.topics);
            } catch (error) {
                console.error("Failed to load result", error);
                Swal.fire('Error', 'Failed to load evaluation details', 'error');
                navigate('/evaluator/evaluations');
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [id, navigate]);

    if (isLoading) return <div className="text-center p-12 text-slate-500">กำลังโหลดข้อมูล...</div>;

    // Calculate overall totals
    let totalScorePercent = 0;

    // Map results by indicatorId for quick lookup
    const resultMap: Record<number, any> = {};
    if (assignment?.results) {
        assignment.results.forEach((r: any) => {
            resultMap[r.indicatorId] = r;
            totalScorePercent += r.adjustedScore || 0;
        });
    }

    const formatRawScore = (ind: any, result: any) => {
        if (!result) return '-';
        if (ind.type === 'SCALE_1_4') return result.score;
        if (ind.type === 'YES_NO') return result.score === 1 ? 'ผ่าน' : 'ไม่ผ่าน';
        return result.score;
    };

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto">
            <div className="flex items-center gap-4 mb-2">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-600"
                >
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">ผลการประเมิน: {assignment?.evaluatee?.name}</h1>
                    <p className="text-slate-500 mt-1">การประเมิน: {assignment?.evaluation?.title}</p>
                </div>
            </div>

            {/* Overall Score Card */}
            <Card className="overflow-hidden border border-slate-200">
                <CardContent className="p-6 bg-gradient-to-br from-[var(--theme-blue-light)]/10 to-white">
                    <div className="flex flex-col md:flex-row items-center gap-6">
                        <div className="flex-shrink-0 bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center justify-center min-w-[120px]">
                            <span className="text-4xl font-black text-[var(--theme-blue)]">{totalScorePercent.toFixed(2)}%</span>
                            <span className="text-sm font-medium text-slate-500 mt-1">คะแนนรวมทั้งหมด</span>
                        </div>
                        <div className="flex-grow w-full">
                            <div className="flex justify-between items-end mb-2">
                                <span className="font-semibold text-slate-700 flex items-center gap-2"><BarChart3 size={18} className="text-[var(--theme-blue)]" /> ความสำเร็จ</span>
                                <span className="text-sm font-bold text-[var(--theme-blue)]">{totalScorePercent.toFixed(2)}/100</span>
                            </div>
                            <ProgressBar value={totalScorePercent} size="lg" />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {topics.map((topic: any, tIndex: number) => {
                let topicTotalWeight = 0;
                let topicEarnedScore = 0;

                topic.indicators?.forEach((ind: any) => {
                    topicTotalWeight += ind.weight || 0;
                    if (resultMap[ind.id]) {
                        topicEarnedScore += resultMap[ind.id].adjustedScore || 0;
                    }
                });

                return (
                    <Card key={topic.id} className="overflow-hidden border border-slate-200">
                        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                            <div>
                                <h3 className="text-lg font-bold text-[var(--theme-blue)]">{tIndex + 1}. {topic.name}</h3>
                                {topic.description && <p className="text-sm text-slate-500 mt-1">{topic.description}</p>}
                            </div>
                            <div className="text-right">
                                <div className="text-sm font-semibold text-slate-700">คะแนนในส่วนนี้</div>
                                <div className="text-lg font-bold text-[var(--theme-blue)]">{topicEarnedScore.toFixed(2)} / {topicTotalWeight.toFixed(2)}%</div>
                            </div>
                        </div>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm table-fixed">
                                    <thead>
                                        <tr className="bg-white border-b border-slate-100">
                                            <th className="px-6 py-4 font-semibold text-slate-600 w-[6%]">ลำดับ</th>
                                            <th className="px-6 py-4 font-semibold text-slate-600 w-[24%]">ชื่อตัวชี้วัด</th>
                                            <th className="px-6 py-4 font-semibold text-slate-600 w-[16%] text-center">ประเภทตัวชี้วัด</th>
                                            <th className="px-6 py-4 font-semibold text-slate-600 w-[10%] text-center">น้ำหนัก</th>
                                            <th className="px-6 py-4 font-semibold text-slate-600 w-[12%] text-center">คะแนนที่ได้</th>
                                            <th className="px-6 py-4 font-semibold text-slate-600 w-[14%] text-center">คิดเป็น %</th>
                                            <th className="px-6 py-4 font-semibold text-slate-600 w-[18%] text-center">หลักฐานประกอบ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {topic.indicators?.map((ind: any, iIndex: number) => {
                                            const result = resultMap[ind.id];
                                            const evidence = ind.evidence?.length > 0 ? ind.evidence[0] : null;

                                            return (
                                                <tr key={ind.id} className="hover:bg-slate-50/50">
                                                    <td className="px-6 py-4 text-slate-500 align-middle">{tIndex + 1}.{iIndex + 1}</td>
                                                    <td className="px-6 py-4 text-slate-800 font-medium align-middle pr-4">
                                                        {ind.name}
                                                    </td>
                                                    <td className="px-6 py-4 align-middle text-center">
                                                        {ind.type === 'SCALE_1_4' ? (
                                                            <Badge variant="info" className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs">
                                                                <Star size={12} className="fill-current" /> ระดับ 1-4
                                                            </Badge>
                                                        ) : (
                                                            <Badge variant={result?.score === 1 ? 'success' : 'danger'} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs">
                                                                {result?.score === 1 ? <CheckCircle size={12} /> : <XCircle size={12} />} ผ่าน/ไม่ผ่าน
                                                            </Badge>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-600 align-middle text-center font-medium">
                                                        {ind.weight}%
                                                    </td>
                                                    <td className="px-6 py-4 text-slate-800 align-middle text-center font-bold text-base">
                                                        {formatRawScore(ind, result)}
                                                    </td>
                                                    <td className="px-6 py-4 align-middle text-center">
                                                        <div className="inline-flex items-center justify-center bg-green-50 text-green-700 font-bold px-3 py-1.5 rounded-md min-w-[60px]">
                                                            {result ? result.adjustedScore.toFixed(2) : '0.00'}
                                                            <Percent size={12} className="ml-0.5 text-green-600/70" />
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 align-middle text-center">
                                                        {evidence ? (
                                                            <a href={`http://localhost:5000${evidence.url}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-[var(--theme-blue)] hover:text-white border border-[var(--theme-blue)] hover:bg-[var(--theme-blue)] px-3 py-1.5 rounded-md transition-all">
                                                                <Download size={14} /> โหลดเอกสาร
                                                            </a>
                                                        ) : (
                                                            <span className="text-slate-400 text-sm">-</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        {/* Row sum per topic */}
                                        <tr className="bg-slate-50 border-t border-slate-200">
                                            <td colSpan={3} className="px-6 py-3 font-bold text-slate-700 text-right uppercase text-xs tracking-wider">รวมคะแนน (หัวข้อนี้)</td>
                                            <td className="px-6 py-3 font-bold text-slate-700 text-center">{topicTotalWeight.toFixed(2)}%</td>
                                            <td className="px-6 py-3 border-r border-transparent"></td>
                                            <td className="px-6 py-3 font-black text-green-700 text-center text-lg">{topicEarnedScore.toFixed(2)}%</td>
                                            <td className="px-6 py-3"></td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                );
            })}

            {/* Grand Total Row representation if requested specifically as a 'row at bottom' */}
            <div className="bg-slate-800 rounded-xl p-6 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
                <div className="flex items-center gap-3">
                    <div className="bg-white/20 p-2 rounded-lg">
                        <BarChart3 size={24} className="text-white" />
                    </div>
                    <span className="text-xl font-bold uppercase tracking-wide text-slate-100">สรุปคะแนนรวมทั้งหมด</span>
                </div>
                <div className="text-4xl font-black text-green-400 flex items-center">{totalScorePercent.toFixed(2)}<Percent size={24} className="ml-1 text-green-400/50" /></div>
            </div>

        </div>
    );
};
