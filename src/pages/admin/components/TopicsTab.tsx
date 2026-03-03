import React, { useState, useEffect } from 'react';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { Plus, Trash2, Edit2, Check, X, CheckSquare, FileQuestion, FileCheck, FileX } from 'lucide-react';
import api from '../../../services/api';
import Swal from 'sweetalert2';

interface TopicsTabProps {
    evaluationId: number;
}

export const TopicsTab: React.FC<TopicsTabProps> = ({ evaluationId }) => {
    const [topics, setTopics] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Create Topic
    const [newTopicName, setNewTopicName] = useState('');
    const [newTopicDesc, setNewTopicDesc] = useState('');

    // Edit Topic
    const [editingTopicId, setEditingTopicId] = useState<number | null>(null);
    const [editTopicForm, setEditTopicForm] = useState({ name: '', description: '' });

    // New/Edit Indicator Form
    const [activeTopicId, setActiveTopicId] = useState<number | null>(null);
    const [editingIndicatorId, setEditingIndicatorId] = useState<number | null>(null);
    const [indicatorForm, setIndicatorForm] = useState({
        name: '',
        type: 'SCALE_1_4',
        weight: '',
        requireEvidence: false
    });

    const fetchTopics = async () => {
        setIsLoading(true);
        try {
            const res = await api.get(`/admin/evaluations/${evaluationId}/topics`);
            setTopics(res.data);
        } catch (error) {
            console.error("Failed to load topics", error);
            Swal.fire('ข้อผิดพลาด', 'ไม่สามารถโหลดข้อมูลหัวข้อประเมินได้', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchTopics();
    }, [evaluationId]);

    // --- Topic Handlers ---
    const handleCreateTopic = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTopicName.trim()) {
            Swal.fire('แจ้งเตือน', 'กรุณากรอกชื่อหัวข้อประเมิน', 'warning');
            return;
        }

        try {
            await api.post(`/admin/evaluations/${evaluationId}/topics`, {
                name: newTopicName,
                description: newTopicDesc
            });
            setNewTopicName('');
            setNewTopicDesc('');
            fetchTopics();
        } catch (error) {
            Swal.fire('ข้อผิดพลาด', 'ไม่สามารถเพิ่มหัวข้อได้', 'error');
        }
    };

    const handleUpdateTopic = async (topicId: number) => {
        if (!editTopicForm.name.trim()) return;
        try {
            await api.patch(`/admin/topics/${topicId}`, {
                name: editTopicForm.name,
                description: editTopicForm.description
            });
            setEditingTopicId(null);
            fetchTopics();
        } catch (error) {
            Swal.fire('ข้อผิดพลาด', 'ไม่สามารถแก้ไขหัวข้อได้', 'error');
        }
    };

    const handleDeleteTopic = async (topicId: number) => {
        const result = await Swal.fire({
            title: 'ยืนยันการลบ?',
            text: "ข้อมูลหัวข้อและตัวชี้วัดภายใต้หัวข้อนี้ทั้งหมดจะถูกลบ",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: 'var(--theme-red)',
            cancelButtonColor: 'var(--theme-blue)',
            confirmButtonText: 'ลบข้อมูล',
            cancelButtonText: 'ยกเลิก'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/admin/topics/${topicId}`);
                fetchTopics();
            } catch (error) {
                Swal.fire('ข้อผิดพลาด', 'ไม่สามารถลบหัวข้อได้', 'error');
            }
        }
    };

    // --- Indicator Handlers ---
    const handleSaveIndicator = async (e: React.FormEvent, topicId: number, isEdit: boolean) => {
        e.preventDefault();
        const weightVal = parseFloat(indicatorForm.weight);

        if (!indicatorForm.name.trim() || isNaN(weightVal) || weightVal <= 0) {
            Swal.fire('แจ้งเตือน', 'กรุณากรอกข้อมูลตัวชี้วัดและน้ำหนักให้ถูกต้อง', 'warning');
            return;
        }

        const topic = topics.find(t => t.id === topicId);
        if (topic) {
            let currentTotal = topic.indicators.reduce((sum: number, ind: any) => sum + ind.weight, 0);
            if (isEdit) {
                // Remove the weight of the currently editing indicator from the total to re-add the new weight
                const editingInd = topic.indicators.find((ind: any) => ind.id === editingIndicatorId);
                if (editingInd) {
                    currentTotal -= editingInd.weight;
                }
            }

            if (currentTotal + weightVal > 100) {
                Swal.fire('ข้อผิดพลาด', `น้ำหนักรวมทุกตัวชี้วัดต้องไม่เกิน 100% (ปัจจุบันรวม ${currentTotal}%)`, 'error');
                return;
            }
        }

        try {
            if (isEdit && editingIndicatorId) {
                await api.patch(`/admin/indicators/${editingIndicatorId}`, {
                    name: indicatorForm.name,
                    type: indicatorForm.type,
                    weight: weightVal,
                    requireEvidence: indicatorForm.requireEvidence
                });
            } else {
                await api.post(`/admin/topics/${topicId}/indicators`, {
                    name: indicatorForm.name,
                    type: indicatorForm.type,
                    weight: weightVal,
                    requireEvidence: indicatorForm.requireEvidence
                });
            }

            resetIndicatorForm();
            fetchTopics();
        } catch (error) {
            Swal.fire('ข้อผิดพลาด', `ไม่สามารถ${isEdit ? 'แก้ไข' : 'เพิ่ม'}ตัวชี้วัดได้`, 'error');
        }
    };

    const handleDeleteIndicator = async (indId: number) => {
        const result = await Swal.fire({
            title: 'ยืนยันการลบตัวชี้วัด?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: 'var(--theme-red)',
            cancelButtonColor: 'var(--theme-blue)',
            confirmButtonText: 'ลบ',
            cancelButtonText: 'ยกเลิก'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/admin/indicators/${indId}`);
                fetchTopics();
            } catch (error) {
                Swal.fire('ข้อผิดพลาด', 'ไม่สามารถลบตัวชี้วัดได้', 'error');
            }
        }
    };

    const resetIndicatorForm = () => {
        setActiveTopicId(null);
        setEditingIndicatorId(null);
        setIndicatorForm({ name: '', type: 'SCALE_1_4', weight: '', requireEvidence: false });
    };

    const startEditIndicator = (topicId: number, ind: any) => {
        setActiveTopicId(topicId);
        setEditingIndicatorId(ind.id);
        setIndicatorForm({
            name: ind.name,
            type: ind.type,
            weight: ind.weight.toString(),
            requireEvidence: ind.requireEvidence
        });
    };

    if (isLoading) return <div className="py-8 text-center text-slate-500">กำลังโหลดหัวข้อประเมิน...</div>;

    return (
        <div className="space-y-8">
            {/* Create Topic Form */}
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                <h3 className="text-sm font-semibold text-slate-800 mb-3">เพิ่มหัวข้อประเมิน</h3>
                <form onSubmit={handleCreateTopic} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    <div className="md:col-span-4">
                        <Input
                            placeholder="ชื่อหัวข้อประเมิน..."
                            value={newTopicName}
                            onChange={e => setNewTopicName(e.target.value)}
                        />
                    </div>
                    <div className="md:col-span-6">
                        <Input
                            placeholder="คำอธิบาย (ไม่บังคับ)..."
                            value={newTopicDesc}
                            onChange={e => setNewTopicDesc(e.target.value)}
                        />
                    </div>
                    <div className="md:col-span-2">
                        <Button type="submit" className="w-full">
                            <Plus size={16} className="mr-1" /> เพิ่ม
                        </Button>
                    </div>
                </form>
            </div>

            {/* Topics List */}
            <div className="space-y-6">
                {topics.length === 0 && (
                    <div className="text-center py-8 text-slate-500 border border-dashed rounded-lg">
                        ยังไม่มีหัวข้อประเมิน กรุณาเพิ่มหัวข้อประเมินด้านบน
                    </div>
                )}

                {topics.map((topic, index) => (
                    <div key={topic.id} className="border border-slate-200 rounded-lg overflow-hidden shadow-sm">
                        <div className="bg-blue-50/50 px-4 py-3 border-b border-slate-200 flex justify-between items-center group">
                            {editingTopicId === topic.id ? (
                                <div className="flex-1 flex gap-2 items-center">
                                    <input
                                        className="border-slate-300 rounded px-2 py-1 text-sm flex-1 max-w-sm"
                                        value={editTopicForm.name}
                                        onChange={e => setEditTopicForm({ ...editTopicForm, name: e.target.value })}
                                    />
                                    <input
                                        className="border-slate-300 rounded px-2 py-1 text-sm flex-1 max-w-sm"
                                        value={editTopicForm.description}
                                        onChange={e => setEditTopicForm({ ...editTopicForm, description: e.target.value })}
                                        placeholder="คำอธิบาย..."
                                    />
                                    <button onClick={() => handleUpdateTopic(topic.id)} className="text-green-600 hover:bg-green-100 p-1.5 rounded"><Check size={18} /></button>
                                    <button onClick={() => setEditingTopicId(null)} className="text-slate-500 hover:text-red-500 hover:bg-red-50 p-1.5 rounded"><X size={18} /></button>
                                </div>
                            ) : (
                                <>
                                    <div>
                                        <h4 className="font-semibold text-slate-800 text-lg">
                                            {index + 1}. {topic.name}
                                        </h4>
                                        {topic.description && <p className="text-xs text-slate-500 mt-0.5">{topic.description}</p>}
                                    </div>
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                        <button
                                            onClick={() => {
                                                setEditingTopicId(topic.id);
                                                setEditTopicForm({ name: topic.name, description: topic.description || '' });
                                            }}
                                            className="text-slate-400 hover:text-orange-500 p-1.5 hover:bg-orange-50 rounded-md transition-colors"
                                            title="แก้ไข"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteTopic(topic.id)}
                                            className="text-slate-400 hover:text-red-500 p-1.5 hover:bg-red-50 rounded-md transition-colors"
                                            title="ลบ"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Indicators Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm whitespace-nowrap">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200">
                                        <th className="px-4 py-3 font-medium text-slate-600 w-12 text-center">ลำดับ</th>
                                        <th className="px-4 py-3 font-medium text-slate-600">ชื่อตัวชี้วัด</th>
                                        <th className="px-4 py-3 font-medium text-slate-600 w-40 text-center">ประเภทตัวชี้วัด</th>
                                        <th className="px-4 py-3 font-medium text-slate-600 w-24 text-center">น้ำหนัก</th>
                                        <th className="px-4 py-3 font-medium text-slate-600 w-32 text-center">หลักฐานประกอบ</th>
                                        <th className="px-4 py-3 font-medium text-slate-600 w-24 text-center">จัดการ</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {topic.indicators?.map((ind: any, i: number) => {
                                        const isEditingObj = editingIndicatorId === ind.id;
                                        if (isEditingObj) {
                                            return (
                                                <tr key={ind.id} className="bg-blue-50/30">
                                                    <td className="px-4 py-3 text-center text-slate-500">{index + 1}.{i + 1}</td>
                                                    <td className="px-4 py-3">
                                                        <Input
                                                            value={indicatorForm.name}
                                                            onChange={e => setIndicatorForm({ ...indicatorForm, name: e.target.value })}
                                                            className="h-8"
                                                        />
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <select
                                                            className="h-8 w-full rounded-md border border-slate-300 px-2 text-sm"
                                                            value={indicatorForm.type}
                                                            onChange={e => setIndicatorForm({ ...indicatorForm, type: e.target.value })}
                                                        >
                                                            <option value="SCALE_1_4">ระดับ 1-4</option>
                                                            <option value="YES_NO">ผ่าน/ไม่ผ่าน</option>
                                                        </select>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <Input
                                                            type="number"
                                                            value={indicatorForm.weight}
                                                            onChange={e => setIndicatorForm({ ...indicatorForm, weight: e.target.value })}
                                                            min="1"
                                                            step="1"
                                                            className="h-8 text-center"
                                                        />
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <select
                                                            className="h-8 w-full rounded-md border border-slate-300 px-2 text-sm"
                                                            value={indicatorForm.requireEvidence ? 'true' : 'false'}
                                                            onChange={e => setIndicatorForm({ ...indicatorForm, requireEvidence: e.target.value === 'true' })}
                                                        >
                                                            <option value="false">ไม่ต้องการ</option>
                                                            <option value="true">ต้องการ</option>
                                                        </select>
                                                    </td>
                                                    <td className="px-4 py-3 text-center">
                                                        <div className="flex justify-center gap-1">
                                                            <button onClick={(e) => handleSaveIndicator(e, topic.id, true)} className="text-green-600 hover:bg-green-100 p-1 rounded"><Check size={16} /></button>
                                                            <button onClick={resetIndicatorForm} className="text-slate-500 hover:text-red-500 hover:bg-red-50 p-1 rounded"><X size={16} /></button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        }

                                        return (
                                            <tr key={ind.id} className="hover:bg-slate-50/50">
                                                <td className="px-4 py-3 text-center text-slate-500">{index + 1}.{i + 1}</td>
                                                <td className="px-4 py-3 text-slate-800 whitespace-normal">{ind.name}</td>
                                                <td className="px-4 py-3 text-center">
                                                    {ind.type === 'SCALE_1_4'
                                                        ? <div className="inline-flex items-center gap-1.5 bg-blue-50 text-[var(--theme-blue)] px-2.5 py-1 rounded-full font-medium text-xs border border-blue-100"><FileQuestion size={14} /> ระดับ 1-4</div>
                                                        : <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full font-medium text-xs border border-emerald-100"><CheckSquare size={14} /> ผ่าน/ไม่ผ่าน</div>
                                                    }
                                                </td>
                                                <td className="px-4 py-3 text-center text-slate-700 font-medium">{ind.weight}%</td>
                                                <td className="px-4 py-3 text-center">
                                                    {ind.requireEvidence
                                                        ? <span className="inline-flex items-center gap-1 text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded font-medium"><FileCheck size={14} /> ต้องการ</span>
                                                        : <span className="inline-flex items-center gap-1 text-xs text-slate-500"><FileX size={14} /> ไม่ต้องการ</span>
                                                    }
                                                </td>
                                                <td className="px-4 py-3 text-center text-slate-400">
                                                    <div className="flex justify-center gap-1 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity" style={{ opacity: 1 }}>
                                                        <button onClick={() => startEditIndicator(topic.id, ind)} className="p-1 hover:text-orange-500 hover:bg-orange-50 rounded"><Edit2 size={16} /></button>
                                                        <button onClick={() => handleDeleteIndicator(ind.id)} className="p-1 hover:text-red-500 hover:bg-red-50 rounded"><Trash2 size={16} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}

                                    {/* Inline Form to Add Indicator */}
                                    {activeTopicId === topic.id && !editingIndicatorId && (
                                        <tr className="bg-blue-50/20">
                                            <td className="px-4 py-3 text-center text-slate-400"><Plus size={16} className="mx-auto" /></td>
                                            <td className="px-4 py-3">
                                                <Input
                                                    placeholder="ตัวชี้วัดใหม่..."
                                                    value={indicatorForm.name}
                                                    onChange={e => setIndicatorForm({ ...indicatorForm, name: e.target.value })}
                                                    className="h-8"
                                                    autoFocus
                                                />
                                            </td>
                                            <td className="px-4 py-3">
                                                <select
                                                    className="h-8 w-full rounded-md border border-slate-300 px-2 text-sm"
                                                    value={indicatorForm.type}
                                                    onChange={e => setIndicatorForm({ ...indicatorForm, type: e.target.value })}
                                                >
                                                    <option value="SCALE_1_4">ระดับ 1-4</option>
                                                    <option value="YES_NO">ผ่าน/ไม่ผ่าน</option>
                                                </select>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="relative">
                                                    <Input
                                                        type="number"
                                                        placeholder="%"
                                                        value={indicatorForm.weight}
                                                        onChange={e => setIndicatorForm({ ...indicatorForm, weight: e.target.value })}
                                                        min="1"
                                                        step="1"
                                                        className="h-8 pr-6 text-center"
                                                    />
                                                    <span className="absolute right-2 top-1.5 text-xs text-slate-400">%</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <select
                                                    className="h-8 w-full rounded-md border border-slate-300 px-2 text-sm"
                                                    value={indicatorForm.requireEvidence ? 'true' : 'false'}
                                                    onChange={e => setIndicatorForm({ ...indicatorForm, requireEvidence: e.target.value === 'true' })}
                                                >
                                                    <option value="false">ไม่ต้องการ</option>
                                                    <option value="true">ต้องการ</option>
                                                </select>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <div className="flex justify-center gap-1">
                                                    <button onClick={(e) => handleSaveIndicator(e, topic.id, false)} className="text-white bg-[var(--theme-blue)] hover:bg-[var(--theme-blue-light)] p-1 rounded-md text-xs font-medium px-2">เพิ่ม</button>
                                                    <button onClick={resetIndicatorForm} className="text-slate-500 hover:text-red-500 hover:bg-red-50 p-1 rounded-md text-xs font-medium px-2">ยกเลิก</button>
                                                </div>
                                            </td>
                                        </tr>
                                    )}

                                    {activeTopicId !== topic.id && (
                                        <tr className="bg-slate-50">
                                            <td colSpan={6} className="px-4 py-2 border-t border-slate-200">
                                                <div className="flex justify-between items-center">
                                                    <span className={`text-xs font-medium ${topic.indicators?.reduce((sum: number, ind: any) => sum + ind.weight, 0) === 100 ? 'text-green-600' : 'text-orange-500'}`}>
                                                        น้ำหนักรวม: {topic.indicators?.reduce((sum: number, ind: any) => sum + ind.weight, 0) || 0}% / 100%
                                                    </span>
                                                    <button
                                                        onClick={() => {
                                                            resetIndicatorForm();
                                                            setActiveTopicId(topic.id);
                                                        }}
                                                        className="text-xs font-medium text-[var(--theme-blue-light)] hover:text-[var(--theme-blue)] flex items-center gap-1 bg-white px-2 py-1 rounded shadow-sm border border-blue-100"
                                                    >
                                                        <Plus size={14} /> เพิ่มตัวชี้วัด
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
