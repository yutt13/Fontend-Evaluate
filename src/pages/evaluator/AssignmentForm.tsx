import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../../components/Card';
import { Button } from '../../components/Button';
import { ArrowLeft, Save, Clock, Download } from 'lucide-react';
import api from '../../services/api';
import Swal from 'sweetalert2';

export const EvaluatorScoringForm: React.FC = () => {
    const { id } = useParams<{ id: string }>(); // ID is the Assignment ID
    const navigate = useNavigate();

    const [assignment, setAssignment] = useState<any>(null);
    const [topics, setTopics] = useState<any[]>([]);
    const [scores, setScores] = useState<Record<number, string | number>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch assignment details (includes evaluation config, and current scores)
                const res = await api.get(`/evaluator/assignments/${id}`);
                setAssignment(res.data.assignment);
                setTopics(res.data.topics);

                // Map existing scores into state
                const typeMap: Record<number, string> = {};
                res.data.topics?.forEach((t: any) => {
                    t.indicators?.forEach((i: any) => typeMap[i.id] = i.type);
                });

                const initialScores: Record<number, string | number> = {};
                if (res.data.assignment?.results) {
                    res.data.assignment.results.forEach((r: any) => {
                        if (typeMap[r.indicatorId] === 'YES_NO') {
                            initialScores[r.indicatorId] = r.score === 1 ? 'PASS' : 'FAIL';
                        } else {
                            initialScores[r.indicatorId] = r.score;
                        }
                    });
                }
                setScores(initialScores);
            } catch (error) {
                console.error("Failed to load scoring form", error);
                Swal.fire('Error', 'Failed to load evaluation details', 'error');
                navigate('/evaluator/evaluations');
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [id, navigate]);

    const handleScoreChange = (indicatorId: number, val: string) => {
        setScores(prev => ({
            ...prev,
            [indicatorId]: val
        }));
    };

    const handleSubmit = async () => {
        // Validate if all indicators are scored
        let missing = 0;
        topics.forEach((topic: any) => {
            topic.indicators?.forEach((ind: any) => {
                if (scores[ind.id] === undefined || scores[ind.id] === '') missing++;
            });
        });

        if (missing > 0) {
            const confirm = await Swal.fire({
                title: 'Incomplete Scoring',
                text: `You have ${missing} missing scores. Save as draft anyway?`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'Yes, save draft',
                cancelButtonText: 'No, let me finish'
            });
            if (!confirm.isConfirmed) return;
        }

        setIsSaving(true);
        try {
            // Transform scores state into backend expected format [{indicatorId, score}]
            const payload = Object.keys(scores).map(key => ({
                indicatorId: parseInt(key),
                score: (topics.find(t => t.indicators.some((i: any) => i.id === parseInt(key)))?.indicators.find((i: any) => i.id === parseInt(key))?.type === 'SCALE_1_4')
                    ? parseFloat(scores[parseInt(key)] as string)
                    : scores[parseInt(key)]
            }));

            await api.post(`/evaluator/assignments/${id}/score`, { scores: payload });

            Swal.fire('Success', 'Scores saved successfully', 'success');
            navigate(-1); // Back to assignment list
        } catch (error) {
            Swal.fire('Error', 'Failed to save scores', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return <div className="text-center p-12 text-slate-500">Loading scoring form...</div>;

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-600"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">ประเมิน: {assignment?.evaluatee?.name}</h1>
                        <p className="text-slate-500 mt-1">การประเมิน: {assignment?.evaluation?.title}</p>
                    </div>
                </div>
                <Button onClick={handleSubmit} isLoading={isSaving} className="shadow-md flex items-center gap-2">
                    <Save size={18} /> บันทึกผล
                </Button>
            </div>

            {topics.map((topic: any, tIndex: number) => (
                <Card key={topic.id} className="overflow-hidden border border-slate-200">
                    <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
                        <h3 className="text-lg font-bold text-[var(--theme-blue)]">{tIndex + 1}. {topic.name}</h3>
                        {topic.description && <p className="text-sm text-slate-500 mt-1">{topic.description}</p>}
                    </div>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm table-fixed">
                                <thead>
                                    <tr className="bg-white border-b border-slate-100">
                                        <th className="px-6 py-4 font-semibold text-slate-600 w-[8%]">ลำดับที่</th>
                                        <th className="px-6 py-4 font-semibold text-slate-600 w-[37%]">ชื่อตัวชี้วัด</th>
                                        <th className="px-6 py-4 font-semibold text-slate-600 w-[10%] text-center">น้ำหนัก</th>
                                        <th className="px-6 py-4 font-semibold text-slate-600 w-[20%]">หลักฐานประกอบ</th>
                                        <th className="px-6 py-4 font-semibold text-slate-600 w-[25%] text-center">คะแนนที่ให้</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {topic.indicators?.map((ind: any, iIndex: number) => {
                                        // Find evidence for this indicator and evaluatee...
                                        const evidence = ind.evidence?.find((e: any) => e.evaluateeId === assignment.evaluateeId);
                                        const requireEvidenceAlert = ind.requireEvidence && !evidence;

                                        return (
                                            <tr key={ind.id} className={`hover:bg-slate-50/50 ${requireEvidenceAlert ? 'bg-red-50/30' : ''}`}>
                                                <td className="px-6 py-4 text-slate-500 align-middle">{tIndex + 1}.{iIndex + 1}</td>
                                                <td className="px-6 py-4 text-slate-800 font-medium align-middle pr-4">
                                                    {ind.name}
                                                </td>
                                                <td className="px-6 py-4 text-slate-600 align-middle text-center">
                                                    {ind.weight}%
                                                </td>
                                                <td className="px-6 py-4 align-middle">
                                                    {evidence ? (
                                                        <a href={`http://localhost:5000${evidence.url}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--theme-blue-light)] hover:text-[var(--theme-blue)] bg-blue-50 px-2.5 py-1.5 rounded-md transition-colors w-full justify-center">
                                                            <Download size={16} /> ดาวน์โหลดเอกสาร
                                                        </a>
                                                    ) : ind.requireEvidence ? (
                                                        <div className="inline-flex items-center justify-center w-full gap-1.5 text-sm font-medium text-amber-600 bg-amber-50 px-2.5 py-1.5 rounded-md">
                                                            <Clock size={16} /> รอหลักฐาน
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-400 text-sm flex justify-center">-</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 align-middle">
                                                    <div className="flex flex-col items-center justify-center w-full">
                                                        <select
                                                            className={`w-full max-w-[200px] p-2 text-sm border rounded-md outline-none transition-colors ${requireEvidenceAlert ? 'cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200' : 'bg-white border-slate-300 focus:border-[var(--theme-blue)] focus:ring-1 focus:ring-[var(--theme-blue)] text-slate-700'}`}
                                                            value={scores[ind.id] !== undefined ? scores[ind.id] : ''}
                                                            onChange={(e) => handleScoreChange(ind.id, e.target.value)}
                                                            disabled={requireEvidenceAlert}
                                                        >
                                                            <option value="" disabled>-- เลือกคะแนน --</option>
                                                            {ind.type === 'SCALE_1_4' ? (
                                                                <>
                                                                    <option value="4">4 - ดีมาก</option>
                                                                    <option value="3">3 - ดี</option>
                                                                    <option value="2">2 - พอใช้</option>
                                                                    <option value="1">1 - ปรับปรุง</option>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <option value="PASS">ผ่าน</option>
                                                                    <option value="FAIL">ไม่ผ่าน</option>
                                                                </>
                                                            )}
                                                        </select>
                                                        {requireEvidenceAlert && (
                                                            <span className="text-[10px] text-red-500 mt-1.5 text-center font-medium bg-white px-2 py-0.5 rounded shadow-sm border border-red-100">รอหลักฐานประกอบพิจารณา</span>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            ))}

            <div className="flex justify-end pt-4 pb-8">
                <Button size="lg" onClick={handleSubmit} isLoading={isSaving} className="min-w-[200px] shadow-lg flex items-center justify-center gap-2 font-bold">
                    <Save size={20} /> บันทึกผล
                </Button>
            </div>

        </div>
    );
};

