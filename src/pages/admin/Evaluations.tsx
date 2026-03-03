import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Badge';
import { Plus, Eye, Trash2, Edit2, Check, X } from 'lucide-react';
import api from '../../services/api';
import Swal from 'sweetalert2';
import { Modal } from '../../components/Modal';
import { Input } from '../../components/Input';

export const AdminEvaluations: React.FC = () => {
    const navigate = useNavigate();
    const [evaluations, setEvaluations] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Modal State for Creation
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ title: '', status: 'DRAFT', startDate: '', endDate: '' });

    // Inline Edit State
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editFormData, setEditFormData] = useState({ title: '', status: 'DRAFT', startDate: '', endDate: '' });

    const fetchEvaluations = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/admin/evaluations');
            setEvaluations(res.data);
        } catch (error) {
            console.error("Failed to fetch evaluations", error);
            Swal.fire('ข้อผิดพลาด', 'ไม่สามารถโหลดข้อมูลการประเมินได้', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchEvaluations();
    }, []);

    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: 'ยืนยันการลบ?',
            text: "ข้อมูลนี้จะถูกลบและไม่สามารถกู้คืนได้!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: 'var(--theme-red)',
            cancelButtonColor: 'var(--theme-blue)',
            confirmButtonText: 'ลบข้อมูล',
            cancelButtonText: 'ยกเลิก'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/admin/evaluations/${id}`);
                Swal.fire('ลบแล้ว!', 'การประเมินถูกลบเรียบร้อยแล้ว.', 'success');
                fetchEvaluations();
            } catch (error) {
                Swal.fire('ข้อผิดพลาด', 'ไม่สามารถลบการประเมินได้', 'error');
            }
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/admin/evaluations', formData);
            setIsModalOpen(false);
            setFormData({ title: '', status: 'DRAFT', startDate: '', endDate: '' });
            Swal.fire({
                icon: 'success',
                title: 'สำเร็จ',
                text: 'เพิ่มแบบประเมินเรียบร้อยแล้ว',
                timer: 1500,
                showConfirmButton: false
            });
            fetchEvaluations();
        } catch (error) {
            Swal.fire('ข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้', 'error');
        }
    };

    // --- Inline Edit Handlers ---
    const startEdit = (evalItem: any) => {
        setEditingId(evalItem.id);
        setEditFormData({
            title: evalItem.title,
            status: evalItem.status,
            startDate: evalItem.startDate ? evalItem.startDate.split('T')[0] : '',
            endDate: evalItem.endDate ? evalItem.endDate.split('T')[0] : '',
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
    };

    const saveEdit = async (id: number) => {
        try {
            await api.patch(`/admin/evaluations/${id}`, editFormData);
            setEditingId(null);
            Swal.fire({
                icon: 'success',
                title: 'อัปเดทสำเร็จ',
                timer: 1000,
                showConfirmButton: false
            });
            fetchEvaluations();
        } catch (error) {
            Swal.fire('ข้อผิดพลาด', 'ไม่สามารถแก้ไขข้อมูลได้', 'error');
        }
    };
    // -----------------------------

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'OPEN': return <Badge variant="success">กำลังประเมิน (OPEN)</Badge>;
            case 'CLOSED': return <Badge variant="danger">ปิดรับ (CLOSED)</Badge>;
            default: return <Badge variant="default">ร่าง (DRAFT)</Badge>;
        }
    };

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">การจัดการข้อมูลการประเมิน</h1>
                    <p className="text-slate-500 mt-1">เพิ่ม ลบ แก้ไข และจัดการแบบประเมินผล</p>
                </div>
                <Button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 shadow-sm">
                    <Plus size={18} />
                    <span>เพิ่มการประเมิน</span>
                </Button>
            </div>

            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-max">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="px-6 py-4 text-sm font-semibold text-slate-700 whitespace-nowrap">ลำดับที่</th>
                                <th className="px-6 py-4 text-sm font-semibold text-slate-700 w-1/4">ชื่อแบบประเมิน</th>
                                <th className="px-6 py-4 text-sm font-semibold text-slate-700 whitespace-nowrap">สถานะ</th>
                                <th className="px-6 py-4 text-sm font-semibold text-slate-700 whitespace-nowrap">วันที่สร้าง</th>
                                <th className="px-6 py-4 text-sm font-semibold text-slate-700 whitespace-nowrap">วันเปิดประเมิน</th>
                                <th className="px-6 py-4 text-sm font-semibold text-slate-700 whitespace-nowrap">วันปิดประเมิน</th>
                                <th className="px-6 py-4 text-sm font-semibold text-slate-700 whitespace-nowrap">ชื่อผู้สร้าง</th>
                                <th className="px-6 py-4 text-sm font-semibold text-slate-700 whitespace-nowrap text-right">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={8} className="px-6 py-8 text-center text-slate-500">
                                        <div className="flex justify-center items-center gap-2">
                                            <div className="w-5 h-5 rounded-full border-2 border-[var(--theme-blue-light)] border-t-transparent animate-spin" />
                                            กำลังโหลดข้อมูล...
                                        </div>
                                    </td>
                                </tr>
                            ) : evaluations.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-6 py-8 text-center text-slate-500">
                                        ยังไม่มีข้อมูลแบบประเมิน กดปุ่มเพิ่มด้านบนเพื่อเริ่มต้น
                                    </td>
                                </tr>
                            ) : (
                                evaluations.map((evalItem, index) => {
                                    const isEditing = editingId === evalItem.id;

                                    return (
                                        <tr key={evalItem.id} className={`hover:bg-slate-50 transition-colors ${isEditing ? 'bg-blue-50/50' : ''}`}>
                                            <td className="px-6 py-4 text-sm text-slate-600 font-medium">{index + 1}</td>

                                            {/* Title */}
                                            <td className="px-6 py-4">
                                                {isEditing ? (
                                                    <input
                                                        type="text"
                                                        value={editFormData.title}
                                                        onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                                                        className="w-full border-slate-300 rounded px-2 py-1 text-sm focus:ring-[var(--theme-blue)] focus:border-[var(--theme-blue)]"
                                                    />
                                                ) : (
                                                    <div className="text-sm font-semibold text-slate-800">{evalItem.title}</div>
                                                )}
                                            </td>

                                            {/* Status */}
                                            <td className="px-6 py-4">
                                                {isEditing ? (
                                                    <select
                                                        value={editFormData.status}
                                                        onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                                                        className="w-full border-slate-300 rounded px-2 py-1 text-sm"
                                                    >
                                                        <option value="DRAFT">ร่าง (DRAFT)</option>
                                                        <option value="OPEN">กำลังประเมิน (OPEN)</option>
                                                        <option value="CLOSED">ปิดรับ (CLOSED)</option>
                                                    </select>
                                                ) : (
                                                    getStatusBadge(evalItem.status)
                                                )}
                                            </td>

                                            {/* Created At - Cannot be edited */}
                                            <td className="px-6 py-4 text-sm text-slate-500 whitespace-nowrap">
                                                {new Date(evalItem.createdAt).toLocaleDateString('th-TH')}
                                            </td>

                                            {/* Start Date */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {isEditing ? (
                                                    <input
                                                        type="date"
                                                        value={editFormData.startDate}
                                                        onChange={(e) => setEditFormData({ ...editFormData, startDate: e.target.value })}
                                                        className="border-slate-300 rounded px-2 py-1 text-sm"
                                                    />
                                                ) : (
                                                    <span className="text-sm text-slate-600">
                                                        {evalItem.startDate ? new Date(evalItem.startDate).toLocaleDateString('th-TH') : '-'}
                                                    </span>
                                                )}
                                            </td>

                                            {/* End Date */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {isEditing ? (
                                                    <input
                                                        type="date"
                                                        value={editFormData.endDate}
                                                        onChange={(e) => setEditFormData({ ...editFormData, endDate: e.target.value })}
                                                        className="border-slate-300 rounded px-2 py-1 text-sm"
                                                    />
                                                ) : (
                                                    <span className="text-sm text-slate-600">
                                                        {evalItem.endDate ? new Date(evalItem.endDate).toLocaleDateString('th-TH') : '-'}
                                                    </span>
                                                )}
                                            </td>

                                            {/* Creator */}
                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {evalItem.creator?.name || '-'}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end gap-2">
                                                    {isEditing ? (
                                                        <>
                                                            <button
                                                                onClick={() => saveEdit(evalItem.id)}
                                                                className="p-1.5 text-green-600 hover:bg-green-50 rounded-md transition-colors"
                                                                title="Save"
                                                            >
                                                                <Check size={18} />
                                                            </button>
                                                            <button
                                                                onClick={cancelEdit}
                                                                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                                                                title="Cancel"
                                                            >
                                                                <X size={18} />
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button
                                                                onClick={() => navigate(`/admin/evaluations/${evalItem.id}`)}
                                                                className="p-1.5 text-slate-400 hover:text-[var(--theme-blue)] rounded-md hover:bg-blue-50 transition-colors"
                                                                title="รายละเอียด"
                                                            >
                                                                <Eye size={18} />
                                                            </button>
                                                            <button
                                                                onClick={() => startEdit(evalItem)}
                                                                className="p-1.5 text-slate-400 hover:text-orange-500 rounded-md hover:bg-orange-50 transition-colors"
                                                                title="แก้ไข Inline"
                                                            >
                                                                <Edit2 size={18} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(evalItem.id)}
                                                                className="p-1.5 text-slate-400 hover:text-[var(--theme-red)] rounded-md hover:bg-red-50 transition-colors"
                                                                title="ลบ"
                                                            >
                                                                <Trash2 size={18} />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="เพิ่มการประเมินใหม่">
                <form onSubmit={handleCreate} className="space-y-4">
                    <Input
                        label="ชื่อแบบประเมิน"
                        placeholder="เช่น การประเมินผลประจำปี 2026"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        required
                        autoFocus
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1">วันเริ่มประเมิน</label>
                            <input
                                type="date"
                                value={formData.startDate}
                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-blue-light)] focus:border-transparent"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1">วันสิ้นสุดการประเมิน</label>
                            <input
                                type="date"
                                value={formData.endDate}
                                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-blue-light)] focus:border-transparent"
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                            ยกเลิก
                        </Button>
                        <Button type="submit">
                            บันทึกข้อมูล
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
