import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { ProgressBar } from '../../components/ProgressBar';
import { ArrowLeft, Upload, CheckCircle, AlertCircle, Star, XCircle, BarChart3, Percent, Download } from 'lucide-react';
import api from '../../services/api';
import Swal from 'sweetalert2';

export const EvaluateeDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>(); // Assignment ID
    const navigate = useNavigate();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [assignment, setAssignment] = useState<any>(null);
    const [topics, setTopics] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [uploadingId, setUploadingId] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState<'details' | 'results'>('details');

    const fetchData = async () => {
        try {
            const res = await api.get(`/me/assignments/${id}`);
            setAssignment(res.data.assignment);
            setTopics(res.data.topics);
        } catch (error) {
            console.error("Failed to load evaluation details", error);
            Swal.fire('Error', 'Failed to load details', 'error');
            navigate('/me/evaluations');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, navigate]);

    const triggerFileUpload = (indicatorId: number) => {
        setUploadingId(indicatorId);
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !uploadingId) return;

        const formData = new FormData();
        formData.append('evidence', file);
        formData.append('assignmentId', id as string);
        formData.append('indicatorId', uploadingId.toString());

        try {
            await api.post('/me/evidence', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            Swal.fire({
                title: 'File Uploaded',
                text: 'แนบหลักฐานเรียบร้อยแล้ว',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
            });
            fetchData();
        } catch (error) {
            Swal.fire('Error', 'Failed to upload evidence', 'error');
        } finally {
            if (fileInputRef.current) fileInputRef.current.value = '';
            setUploadingId(null);
        }
    };

    const isCompleted = assignment?.progress === 100;

    // Calculate Score for Results Tab
    let totalScorePercent = 0;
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

    if (isLoading) return <div className="text-center p-12 text-slate-500">กำลังโหลดข้อมูล...</div>;

    const renderTypeBadge = (type: string, result?: any) => {
        if (type === 'SCALE_1_4') {
            return (
                <Badge variant="info" className="inline-flex items-center gap-1.5 px-2 py-1 text-xs">
                    <Star size={12} className="fill-current" /> ระดับ 1-4
                </Badge>
            );
        }

        let variant: "default" | "success" | "danger" | "warning" | "info" = "warning";
        if (result !== undefined) {
            variant = result?.score === 1 ? 'success' : 'danger';
        }

        return (
            <Badge variant={variant} className="inline-flex items-center gap-1.5 px-2 py-1 text-xs">
                {result?.score === 1 ? <CheckCircle size={12} /> : result?.score === 0 ? <XCircle size={12} /> : <AlertCircle size={12} />} ผ่าน/ไม่ผ่าน
            </Badge>
        );
    };

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto pb-12">
            {/* Header Section */}
            <div className="flex items-center gap-4 mb-2">
                <button
                    onClick={() => navigate('/me/evaluations')}
                    className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-600"
                >
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">{assignment?.evaluation?.title}</h1>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-slate-600">
                        <p>ผู้ประเมิน: <span className="font-semibold text-slate-800">{assignment?.evaluator?.name}</span></p>
                        <p>ระยะเวลา: <span className="font-medium text-[var(--theme-blue)]">{new Date(assignment?.evaluation?.startDate).toLocaleDateString('th-TH')} - {new Date(assignment?.evaluation?.endDate).toLocaleDateString('th-TH')}</span></p>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-slate-200">
                <nav className="flex space-x-8" aria-label="Tabs">
                    <button
                        onClick={() => setActiveTab('details')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'details'
                            ? 'border-[var(--theme-blue)] text-[var(--theme-blue)]'
                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                            }`}
                    >
                        รายละเอียดตัวชี้วัด
                    </button>
                    {isCompleted && (
                        <button
                            onClick={() => setActiveTab('results')}
                            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'results'
                                ? 'border-green-500 text-green-600'
                                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                                }`}
                        >
                            ผลการประเมิน
                        </button>
                    )}
                </nav>
            </div>

            {/* Hidden File Input for Evidence Upload */}
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
                accept=".pdf,.doc,.docx,.jpg,.png,.jpeg"
            />

            {/* Content: รายละเอียดตัวชี้วัด (Details Tab) */}
            {activeTab === 'details' && (
                <div className="space-y-6">
                    {/* Optional: Show progress if evaluator hasn't finished */}
                    {!isCompleted && (
                        <div className="bg-amber-50 rounded-xl p-4 border border-amber-100 flex items-center justify-between">
                            <div>
                                <h4 className="font-semibold text-amber-800 text-sm">การประเมินอยู่ระหว่างดำเนินการ</h4>
                                <p className="text-xs text-amber-700 mt-1">ผู้ประเมินให้คะแนนไปแล้ว {assignment?.progress}% - คุณจะสามารถดูผลประเมินได้เมื่อ 100%</p>
                            </div>
                            <div className="w-32">
                                <ProgressBar value={assignment?.progress || 0} size="sm" />
                            </div>
                        </div>
                    )}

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
                                                <th className="px-6 py-4 font-semibold text-slate-600 w-[8%]">ลำดับ</th>
                                                <th className="px-6 py-4 font-semibold text-slate-600 w-[30%]">ชื่อตัวชี้วัด</th>
                                                <th className="px-6 py-4 font-semibold text-slate-600 w-[17%] text-center">ประเภทตัวชี้วัด</th>
                                                <th className="px-6 py-4 font-semibold text-slate-600 w-[10%] text-center">น้ำหนัก</th>
                                                <th className="px-6 py-4 font-semibold text-slate-600 w-[35%] text-left">ช่องแนบหลักฐาน</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {topic.indicators?.map((ind: any, iIndex: number) => {
                                                const evidence = ind.evidences?.find((e: any) => e.evaluateeId === assignment.evaluateeId);

                                                return (
                                                    <tr key={ind.id} className="hover:bg-slate-50/50 transition-colors">
                                                        <td className="px-6 py-4 text-slate-500 align-middle">{tIndex + 1}.{iIndex + 1}</td>
                                                        <td className="px-6 py-4 text-slate-800 font-medium align-middle pr-4">{ind.name}</td>
                                                        <td className="px-6 py-4 align-middle text-center">
                                                            {renderTypeBadge(ind.type)}
                                                        </td>
                                                        <td className="px-6 py-4 align-middle text-center font-medium text-slate-600">
                                                            {ind.weight}%
                                                        </td>
                                                        <td className="px-6 py-4 align-middle text-left">
                                                            <div className="flex flex-col gap-2 relative">
                                                                {ind.requireEvidence && !evidence && (
                                                                    <div className="text-xs font-semibold text-red-500 mb-1 flex items-center gap-1">
                                                                        <AlertCircle size={12} /> จำเป็นต้องแนบหลักฐาน
                                                                    </div>
                                                                )}
                                                                <div className="flex flex-wrap items-center gap-2">
                                                                    {evidence && (
                                                                        <a href={`http://localhost:5000${evidence.url}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--theme-blue)] hover:text-white border border-[var(--theme-blue)] hover:bg-[var(--theme-blue)] px-3 py-1.5 rounded-md transition-all">
                                                                            <Download size={14} /> ดูเอกสารปัจจุบัน
                                                                        </a>
                                                                    )}
                                                                    {/* Always show upload button to allow replacing */}
                                                                    <Button
                                                                        size="sm"
                                                                        variant={ind.requireEvidence && !evidence ? 'primary' : 'outline'}
                                                                        onClick={() => triggerFileUpload(ind.id)}
                                                                        className="flex items-center gap-1.5 whitespace-nowrap text-xs h-8"
                                                                        disabled={assignment?.evaluation?.status === 'CLOSED'}
                                                                    >
                                                                        <Upload size={14} /> {evidence ? 'เปลี่ยนแปลงไฟล์' : 'อัปโหลดไฟล์'}
                                                                    </Button>
                                                                </div>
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
                </div>
            )}

            {/* Content: ผลการประเมิน (Results Tab) */}
            {activeTab === 'results' && isCompleted && (
                <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-300">

                    {/* Summary Section */}
                    <Card className="overflow-hidden border border-slate-200">
                        <CardContent className="p-6 bg-gradient-to-br from-[var(--theme-blue-light)]/10 to-white">
                            <div className="flex flex-col md:flex-row items-center gap-6">
                                <div className="flex-shrink-0 bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center justify-center min-w-[140px]">
                                    <span className="text-4xl font-black text-green-500">{totalScorePercent.toFixed(2)}%</span>
                                    <span className="text-sm font-bold text-slate-500 mt-1">คะแนนรวมสุทธิ</span>
                                </div>
                                <div className="flex-grow w-full">
                                    <h3 className="text-lg font-bold text-slate-800 mb-1">{assignment?.evaluation?.title}</h3>
                                    <p className="text-sm text-slate-500 mb-3">ผู้ประเมิน: {assignment?.evaluator?.name}</p>

                                    <div className="flex justify-between items-end mb-1">
                                        <span className="font-semibold text-slate-700 flex items-center gap-2"><BarChart3 size={16} className="text-green-500" /> ผลประเมิน</span>
                                        <span className="text-xs font-bold text-green-600">{totalScorePercent.toFixed(2)}/100</span>
                                    </div>
                                    <ProgressBar value={totalScorePercent} size="lg" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Detailed Result Tables per Topic */}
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
                                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
                                    <h3 className="text-lg font-bold text-slate-800">{tIndex + 1}. {topic.name}</h3>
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
                                                    const evidence = ind.evidences?.find((e: any) => e.evaluateeId === assignment.evaluateeId);

                                                    return (
                                                        <tr key={ind.id} className="hover:bg-slate-50/50">
                                                            <td className="px-6 py-4 text-slate-500 align-middle">{tIndex + 1}.{iIndex + 1}</td>
                                                            <td className="px-6 py-4 text-slate-800 font-medium align-middle pr-4">{ind.name}</td>
                                                            <td className="px-6 py-4 align-middle text-center">
                                                                {renderTypeBadge(ind.type, result)}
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
                                                                    <a href={`http://localhost:5000${evidence.url}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--theme-blue)] hover:text-white border border-[var(--theme-blue)] hover:bg-[var(--theme-blue)] px-3 py-1.5 rounded-md transition-all">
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

                    {/* Grand Total Row */}
                    <div className="bg-slate-800 rounded-xl p-6 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-lg">
                                <BarChart3 size={24} className="text-white" />
                            </div>
                            <span className="text-xl font-bold uppercase tracking-wide text-slate-100">สรุปคะแนนรวมทั้งหมด</span>
                        </div>
                        <div className="text-4xl font-black text-green-400 flex items-center">
                            {totalScorePercent.toFixed(2)}<Percent size={24} className="ml-1 text-green-400/50" />
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};
