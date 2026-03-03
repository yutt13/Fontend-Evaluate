import React, { useState, useEffect } from 'react';
import { Button } from '../../../components/Button';
import { Trash2, UserPlus } from 'lucide-react';
import api from '../../../services/api';
import Swal from 'sweetalert2';

interface AssignmentsTabProps {
    evaluationId: number;
}

export const AssignmentsTab: React.FC<AssignmentsTabProps> = ({ evaluationId }) => {
    const [assignments, setAssignments] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [newAssignment, setNewAssignment] = useState({
        evaluatorId: '',
        evaluateeId: ''
    });

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const resAssign = await api.get(`/admin/assignments`, { params: { evaluationId } });
            setAssignments(resAssign.data);

            const resUsers = await api.get('/users');
            setUsers(resUsers.data);
        } catch (error) {
            console.error("Failed to load assignment data", error);
            Swal.fire('ข้อผิดพลาด', 'ไม่สามารถโหลดข้อมูลการจับคู่ประเมินได้', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [evaluationId]);

    const handleCreateAssignment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newAssignment.evaluatorId || !newAssignment.evaluateeId) return;

        if (newAssignment.evaluatorId === newAssignment.evaluateeId) {
            Swal.fire('แจ้งเตือน', 'ผู้ประเมินและผู้รับการประเมินต้องไม่เป็นบุคคลเดียวกัน', 'warning');
            return;
        }

        try {
            await api.post(`/admin/assignments`, {
                evaluationId,
                evaluatorId: parseInt(newAssignment.evaluatorId),
                evaluateeId: parseInt(newAssignment.evaluateeId)
            });

            setNewAssignment({ evaluatorId: '', evaluateeId: '' });
            Swal.fire({
                title: 'บันทึกสำเร็จ',
                icon: 'success',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 1500
            });
            fetchData();
        } catch (error: any) {
            Swal.fire('ข้อผิดพลาด', error.response?.data?.error || 'ไม่สามารถจับคู่แบบประเมินได้ อาจซ้ำกัน', 'error');
        }
    };

    const handleDeleteAssignment = async (assignId: number) => {
        const result = await Swal.fire({
            title: 'ยืนยันการลบการจับคู่?',
            text: "ข้อมูลผลการประเมินของคู่นี้(ถ้ามี)จะถูกลบไปด้วย คุณแน่ใจหรือไม่?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: 'var(--theme-red)',
            cancelButtonColor: 'var(--theme-blue)',
            confirmButtonText: 'ลบข้อมูล',
            cancelButtonText: 'ยกเลิก'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/admin/assignments/${assignId}`);
                fetchData();
            } catch (error) {
                Swal.fire('ข้อผิดพลาด', 'ไม่สามารถลบการจับคู่ได้', 'error');
            }
        }
    };

    if (isLoading) return <div className="py-8 text-center text-slate-500">กำลังโหลดผู้ประเมิน...</div>;

    const evaluators = users.filter(u => u.role === 'EVALUATOR');
    const evaluatees = users.filter(u => u.role === 'EVALUATEE');

    return (
        <div className="space-y-8">
            {/* Create Assignment Form */}
            <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                <h3 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
                    <UserPlus size={18} className="text-[var(--theme-blue)]" />
                    จัดการคู่ประเมิน (Assignment)
                </h3>
                <form onSubmit={handleCreateAssignment} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    <div className="md:col-span-5 space-y-1">
                        <label className="block text-xs font-semibold text-slate-600 uppercase">ผู้ประเมิน</label>
                        <select
                            className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[var(--theme-blue-light)]"
                            value={newAssignment.evaluatorId}
                            onChange={e => setNewAssignment({ ...newAssignment, evaluatorId: e.target.value })}
                            required
                        >
                            <option value="" disabled>เลือกผู้ประเมิน...</option>
                            {evaluators.map(u => (
                                <option key={u.id} value={u.id}>{u.name} (แผนก: {u.department?.name || '-'})</option>
                            ))}
                        </select>
                    </div>
                    <div className="md:col-span-5 space-y-1">
                        <label className="block text-xs font-semibold text-slate-600 uppercase">ผู้รับการประเมิน</label>
                        <select
                            className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[var(--theme-blue-light)]"
                            value={newAssignment.evaluateeId}
                            onChange={e => setNewAssignment({ ...newAssignment, evaluateeId: e.target.value })}
                            required
                        >
                            <option value="" disabled>เลือกผู้รับการประเมิน...</option>
                            {evaluatees.map(u => (
                                <option key={u.id} value={u.id}>{u.name} (แผนก: {u.department?.name || '-'})</option>
                            ))}
                        </select>
                    </div>
                    <div className="md:col-span-2">
                        <Button type="submit" className="w-full h-10">เพิ่ม</Button>
                    </div>
                </form>
            </div>

            {/* Assignments Table */}
            <div className="border border-slate-200 rounded-lg overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="px-6 py-4 font-medium text-slate-600 w-16">ลำดับ</th>
                                <th className="px-6 py-4 font-medium text-slate-600 w-1/2">ผู้ประเมิน</th>
                                <th className="px-6 py-4 font-medium text-slate-600 w-1/2">ผู้รับการประเมิน</th>
                                <th className="px-6 py-4 font-medium text-slate-600 w-24 text-center">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {assignments.length === 0 ? (
                                <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-500">ยังไม่มีการจับคู่ประเมิน</td></tr>
                            ) : (
                                assignments.map((assign, index) => (
                                    <tr key={assign.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 text-slate-500">{index + 1}</td>
                                        <td className="px-6 py-4 font-medium text-slate-800">{assign.evaluator?.name || '-'}</td>
                                        <td className="px-6 py-4 text-slate-700">{assign.evaluatee?.name || '-'}</td>
                                        <td className="px-6 py-4 text-center text-slate-400 hover:text-[var(--theme-red)]">
                                            <button onClick={() => handleDeleteAssignment(assign.id)} className="p-1.5 hover:bg-red-50 rounded" title="ลบข้อมูล">
                                                <Trash2 size={18} />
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
