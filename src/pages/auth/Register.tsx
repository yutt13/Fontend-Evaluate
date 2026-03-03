import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/Card';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Award, Mail, Lock, User, Building, ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import Swal from 'sweetalert2';

export const Register: React.FC = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [departments, setDepartments] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'EVALUATEE', // Default
        departmentId: ''
    });

    // Fetch departments on mount for the dropdown
    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                const response = await api.get('/departments');
                setDepartments(response.data);
            } catch (error) {
                console.error("Failed to fetch departments", error);
            }
        };
        fetchDepartments();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (formData.password !== formData.confirmPassword) {
            Swal.fire('ข้อผิดพลาด', 'รหัสผ่านไม่ตรงกัน', 'error');
            return;
        }

        if (formData.role === 'ADMIN') {
            Swal.fire('ข้อผิดพลาด', 'ไม่สามารถลงทะเบียนเป็นผู้ดูแลระบบโดยตรงได้', 'error');
            return;
        }

        if (!formData.departmentId) {
            Swal.fire('ข้อผิดพลาด', 'กรุณาเลือกแผนก', 'error');
            return;
        }

        setIsLoading(true);
        try {
            await api.post('/auth/register', {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                role: formData.role,
                departmentId: parseInt(formData.departmentId)
            });

            Swal.fire({
                icon: 'success',
                title: 'ลงทะเบียนสำเร็จ',
                text: 'คุณสามารถเข้าสู่ระบบด้วยข้อมูลของคุณได้แล้ว',
                confirmButtonColor: 'var(--theme-blue)'
            }).then(() => {
                navigate('/login');
            });

        } catch (error: any) {
            console.error('Registration failed:', error);
            const msg = error.response?.data?.error || 'การลงทะเบียนล้มเหลว กรุณาลองใหม่อีกครั้ง';
            Swal.fire('ลงทะเบียนไม่สำเร็จ', msg, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--theme-bg)] flex items-center justify-center p-4 py-12">
            <Card className="w-full max-w-lg shadow-lg border-t-4 border-t-[var(--theme-blue)]">
                <CardHeader className="text-center pb-2">
                    <div className="mx-auto bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                        <Award className="w-8 h-8 text-[var(--theme-blue)]" />
                    </div>
                    <CardTitle className="text-2xl text-[var(--theme-blue)]">สร้างบัญชีผู้ใช้</CardTitle>
                    <p className="text-sm text-slate-500 mt-2">เข้าร่วมระบบประเมินผลบุคลากร</p>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleRegister} className="space-y-4 pt-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Name */}
                            <div className="space-y-1 relative col-span-2">
                                <User className="absolute left-3 top-9 text-slate-400 w-5 h-5" />
                                <Input
                                    label="ชื่อ-นามสกุล"
                                    name="name"
                                    type="text"
                                    placeholder="กรอกชื่อ-นามสกุลของคุณ"
                                    className="pl-10"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {/* Email */}
                            <div className="space-y-1 relative col-span-2 md:col-span-1">
                                <Mail className="absolute left-3 top-9 text-slate-400 w-5 h-5" />
                                <Input
                                    label="อีเมล (Email Address)"
                                    name="email"
                                    type="email"
                                    placeholder="กรอกอีเมล"
                                    className="pl-10"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {/* Department Dropdown */}
                            <div className="space-y-1 relative col-span-2 md:col-span-1">
                                <Building className="absolute left-3 top-9 text-slate-400 w-5 h-5" />
                                <label className="block text-sm font-medium text-slate-700 mb-1">แผนก (Department)</label>
                                <select
                                    name="departmentId"
                                    value={formData.departmentId}
                                    onChange={handleChange}
                                    required
                                    className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--theme-blue-light)] focus:border-transparent"
                                >
                                    <option value="" disabled>เลือกแผนก</option>
                                    {departments.map((dep) => (
                                        <option key={dep.id} value={dep.id}>{dep.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Role Dropdown */}
                            <div className="space-y-1 relative col-span-2 border rounded-md p-3 bg-slate-50 border-slate-200 mt-2">
                                <div className="flex items-center gap-2 mb-2">
                                    <ShieldCheck className="text-[var(--theme-blue)] w-5 h-5" />
                                    <label className="block text-sm font-semibold text-slate-700">เลือกบทบาท</label>
                                </div>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="role"
                                            value="EVALUATEE"
                                            checked={formData.role === 'EVALUATEE'}
                                            onChange={handleChange}
                                            className="text-[var(--theme-blue-light)] focus:ring-[var(--theme-blue-light)] h-4 w-4"
                                        />
                                        <span className="text-sm">ผู้รับการประเมิน (EVALUATEE)</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="role"
                                            value="EVALUATOR"
                                            checked={formData.role === 'EVALUATOR'}
                                            onChange={handleChange}
                                            className="text-[var(--theme-blue-light)] focus:ring-[var(--theme-blue-light)] h-4 w-4"
                                        />
                                        <span className="text-sm">ผู้ประเมิน (EVALUATOR)</span>
                                    </label>
                                </div>
                            </div>

                            {/* Passwords */}
                            <div className="space-y-1 relative col-span-2 md:col-span-1">
                                <Lock className="absolute left-3 top-9 text-slate-400 w-5 h-5" />
                                <Input
                                    label="รหัสผ่าน (Password)"
                                    name="password"
                                    type="password"
                                    placeholder="กรอกรหัสผ่าน"
                                    className="pl-10"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="space-y-1 relative col-span-2 md:col-span-1">
                                <Lock className="absolute left-3 top-9 text-slate-400 w-5 h-5" />
                                <Input
                                    label="ยืนยันรหัสผ่าน (Confirm Password)"
                                    name="confirmPassword"
                                    type="password"
                                    placeholder="ยืนยันรหัสผ่านอีกครั้ง"
                                    className="pl-10"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="pt-4">
                            <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
                                สร้างบัญชีผู้ใช้
                            </Button>
                        </div>
                    </form>

                    <div className="mt-6 text-center text-sm text-slate-600">
                        มีบัญชีผู้ใช้แล้ว?{' '}
                        <Link to="/login" className="font-semibold text-[var(--theme-blue-light)] hover:text-[var(--theme-blue)] transition-colors">
                            เข้าสู่ระบบที่นี่
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
