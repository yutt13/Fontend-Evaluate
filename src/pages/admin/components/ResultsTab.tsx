import React, { useState, useEffect } from 'react';
import { ProgressBar } from '../../../components/ProgressBar';
import { Download, FileQuestion, CheckSquare } from 'lucide-react';
import api from '../../../services/api';

interface ResultsTabProps {
    evaluationId: number;
}

export const ResultsTab: React.FC<ResultsTabProps> = ({ evaluationId }) => {
    const [assignments, setAssignments] = useState<any[]>([]);
    const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>('');
    const [resultData, setResultData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const fetchAssignments = async () => {
            try {
                const res = await api.get(`/admin/assignments`, { params: { evaluationId } });
                setAssignments(res.data);
            } catch (error) {
                console.error("Failed to load assignments", error);
            }
        };
        fetchAssignments();
    }, [evaluationId]);

    useEffect(() => {
        if (!selectedAssignmentId) {
            setResultData(null);
            return;
        }

        const fetchResults = async () => {
            setIsLoading(true);
            try {
                const res = await api.get(`/admin/assignments/${selectedAssignmentId}/results`);
                setResultData(res.data);
            } catch (error) {
                console.error("Failed to load results", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchResults();
    }, [selectedAssignmentId]);

    const selectedAssignment = assignments.find(a => a.id.toString() === selectedAssignmentId);

    // Fixed Column Widths definition for consistency across all tables
    const colWidths = {
        col1: "w-16", // ลำดับที่
        col2: "w-[250px]", // ชื่อตัวชี้วัด
        col3: "w-40 text-center", // ประเภทตัวชี้วัด
        col4: "w-24 text-center", // น้ำหนัก
        col5: "w-28 text-center", // คะแนนที่ได้
        col6: "w-40 text-center", // คะแนนที่ปรับแล้ว
        col7: "w-32 text-center"  // หลักฐานประกอบ
    };

    return (
        <div className="space-y-6">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                <label className="block text-sm font-semibold text-slate-700 mb-2">เลือกคู่ประเมินเพื่อดูผลลัพธ์</label>
                <select
                    className="h-10 w-full md:w-2/3 rounded-md border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--theme-blue-light)] outline-none"
                    value={selectedAssignmentId}
                    onChange={e => setSelectedAssignmentId(e.target.value)}
                >
                    <option value="">-- เลือกคู่ประเมิน --</option>
                    {assignments.map(assign => (
                        <option key={assign.id} value={assign.id}>
                            ผู้ประเมิน: {assign.evaluator?.name} ➤ ผู้รับการประเมิน: {assign.evaluatee?.name}
                        </option>
                    ))}
                </select>
            </div>

            {isLoading && <div className="text-center py-12 text-slate-500">กำลังโหลดผลการประเมิน...</div>}

            {!isLoading && resultData && selectedAssignment && (
                <div className="space-y-6 animate-in fade-in duration-300">

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-lg border border-slate-200 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1.5 h-full bg-[var(--theme-blue)]"></div>
                        <div className="pl-2">
                            <h3 className="text-xl font-bold text-slate-800 mb-1">{resultData.evaluationTitle || 'ผลการประเมิน'}</h3>
                            <div className="flex flex-col gap-1 text-sm text-slate-600">
                                <div><span className="font-semibold text-slate-700">ผู้ประเมิน:</span> {selectedAssignment.evaluator?.name}</div>
                                <div><span className="font-semibold text-slate-700">ผู้รับการประเมิน:</span> {selectedAssignment.evaluatee?.name}</div>
                            </div>
                        </div>
                        <div className="w-full md:w-1/3 min-w-[250px] bg-slate-50 p-4 rounded-lg border border-slate-100">
                            <div className="flex justify-between items-end mb-2">
                                <span className="text-sm font-semibold text-slate-700">คะแนนรวมทั้งหมด</span>
                                <div className="text-right">
                                    <span className="text-3xl font-bold text-[var(--theme-blue)]">{resultData.percent}%</span>
                                    <span className="text-xs font-medium text-slate-500 block">จาก 100%</span>
                                </div>
                            </div>
                            <ProgressBar value={resultData.percent} size="md" />
                            <div className="text-xs text-slate-500 mt-2 text-right">({resultData.totalScore} / {resultData.maxScore} คะแนนดิบ)</div>
                        </div>
                    </div>

                    {/* Results Grouped by Topic */}
                    <div className="space-y-6">
                        <h3 className="text-lg font-bold text-slate-800 border-b pb-2">รายละเอียดผลการประเมินแยกตามหัวข้อ</h3>

                        {resultData.topics?.map((topic: any, index: number) => (
                            <div key={topic.id} className="border border-slate-200 rounded-lg overflow-hidden shadow-sm">
                                <div className="bg-blue-50/50 px-4 py-3 border-b border-slate-200">
                                    <h4 className="font-semibold text-slate-800 text-lg">{index + 1}. {topic.name}</h4>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm whitespace-nowrap table-fixed min-w-[1000px]">
                                        <thead>
                                            <tr className="bg-slate-50 border-b border-slate-200">
                                                <th className={`px-4 py-3 font-medium text-slate-600 ${colWidths.col1}`}>ลำดับที่</th>
                                                <th className={`px-4 py-3 font-medium text-slate-600 ${colWidths.col2}`}>ชื่อตัวชี้วัด</th>
                                                <th className={`px-4 py-3 font-medium text-slate-600 ${colWidths.col3}`}>ประเภทตัวชี้วัด</th>
                                                <th className={`px-4 py-3 font-medium text-slate-600 ${colWidths.col4}`}>น้ำหนัก</th>
                                                <th className={`px-4 py-3 font-medium text-slate-600 ${colWidths.col5}`}>คะแนนที่ได้</th>
                                                <th className={`px-4 py-3 font-medium text-slate-600 ${colWidths.col6}`}>คะแนนที่ปรับแล้วเป็น %</th>
                                                <th className={`px-4 py-3 font-medium text-slate-600 ${colWidths.col7}`}>หลักฐานประกอบ</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {topic.indicators?.map((ind: any, i: number) => (
                                                <tr key={ind.id} className="hover:bg-slate-50/50">
                                                    <td className={`px-4 py-3 text-slate-500 text-center ${colWidths.col1}`}>{index + 1}.{i + 1}</td>
                                                    <td className={`px-4 py-3 text-slate-800 whitespace-normal ${colWidths.col2}`}>{ind.name}</td>
                                                    <td className={`px-4 py-3 ${colWidths.col3}`}>
                                                        {ind.type === 'SCALE_1_4'
                                                            ? <div className="inline-flex items-center gap-1.5 bg-blue-50 text-[var(--theme-blue)] px-2.5 py-1 rounded-full font-medium text-xs border border-blue-100"><FileQuestion size={14} /> ระดับ 1-4</div>
                                                            : <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full font-medium text-xs border border-emerald-100"><CheckSquare size={14} /> ผ่าน/ไม่ผ่าน</div>
                                                        }
                                                    </td>
                                                    <td className={`px-4 py-3 text-slate-600 ${colWidths.col4}`}>{ind.weight}%</td>
                                                    <td className={`px-4 py-3 font-semibold text-slate-800 ${colWidths.col5}`}>
                                                        {ind.score !== null && ind.score !== undefined ? ind.score : '-'}
                                                    </td>
                                                    <td className={`px-4 py-3 text-[var(--theme-blue)] font-bold ${colWidths.col6}`}>
                                                        {ind.adjustedScore !== null && ind.adjustedScore !== undefined ? `${ind.adjustedScore}%` : '-'}
                                                    </td>
                                                    <td className={`px-4 py-3 ${colWidths.col7}`}>
                                                        {ind.evidenceUrl ? (
                                                            <a href={`http://localhost:5000${ind.evidenceUrl}`} target="_blank" rel="noopener noreferrer"
                                                                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 bg-blue-50 text-[var(--theme-blue)] hover:bg-[var(--theme-blue)] hover:text-white rounded transition-colors text-xs font-medium">
                                                                <Download size={14} /> ดาวน์โหลด
                                                            </a>
                                                        ) : (
                                                            <span className="text-slate-400 text-xs">-</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                            <tr className="bg-slate-50 border-t border-slate-200 font-medium h-12">
                                                <td colSpan={3} className="px-4 py-3 text-right text-slate-700 uppercase tracking-wider text-xs">คะแนนรวมทั้งหมดในหัวข้อนี้ :</td>
                                                <td className={`px-4 py-3 text-center text-slate-600 ${colWidths.col4}`}>
                                                    {topic.indicators?.reduce((sum: number, ind: any) => sum + ind.weight, 0)}%
                                                </td>
                                                <td className={`px-4 py-3 text-center font-bold text-slate-800 ${colWidths.col5}`}>{topic.topicTotalScore}</td>
                                                <td className={`px-4 py-3 text-center text-[var(--theme-blue)] font-bold ${colWidths.col6}`}>{topic.topicPercent}%</td>
                                                <td className={colWidths.col7}></td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {!isLoading && !resultData && selectedAssignmentId && (
                <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-lg">
                    <p className="text-slate-500">ยังไม่มีข้อมูลผลการประเมิน หรือการประเมินยังไม่เสร็จสิ้น</p>
                </div>
            )}
        </div>
    );
};
