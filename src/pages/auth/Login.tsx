import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/Card';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Award, Lock, Mail } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import Swal from 'sweetalert2';

export const Login: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const auth = useAuth(); // Ignore Context undefined error for now, wrapped in App

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) {
            Swal.fire('ข้อผิดพลาด', 'กรุณากรอกอีเมลและรหัสผ่าน', 'error');
            return;
        }

        setIsLoading(true);
        try {
            const response = await api.post('/auth/login', { email, password });

            const { token, ...userData } = response.data;
            const user = userData as any; // Cast safely to pass to auth context

            // Update Context
            if (auth && auth.login) {
                auth.login(token, user);
            }

            Swal.fire({
                icon: 'success',
                title: 'เข้าสู่ระบบสำเร็จ',
                text: `ยินดีต้อนรับ, ${user.name}`,
                timer: 1500,
                showConfirmButton: false
            });

            navigate('/home');
        } catch (error: any) {
            console.error('Login failed:', error);
            const msg = error.response?.data?.message || 'ข้อมูลไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง';
            Swal.fire('การเข้าสู่ระบบล้มเหลว', msg, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--theme-bg)] flex items-center justify-center p-4">
            <Card className="w-full max-w-md shadow-lg border-t-4 border-t-[var(--theme-blue)]">
                <CardHeader className="text-center pb-2">
                    <div className="mx-auto bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                        <Award className="w-8 h-8 text-[var(--theme-blue)]" />
                    </div>
                    <CardTitle className="text-2xl text-[var(--theme-blue)]">ยินดีต้อนรับ</CardTitle>
                    <p className="text-sm text-slate-500 mt-2">ลงชื่อเข้าใช้ระบบเพื่อดำเนินการต่อ</p>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleLogin} className="space-y-4 pt-4">
                        <div className="space-y-1 relative">
                            <Mail className="absolute left-3 top-9 text-slate-400 w-5 h-5" />
                            <Input
                                label="อีเมล (Email)"
                                type="email"
                                placeholder="กรอกอีเมลของคุณ"
                                className="pl-10"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-1 relative">
                            <Lock className="absolute left-3 top-9 text-slate-400 w-5 h-5" />
                            <Input
                                label="รหัสผ่าน (Password)"
                                type="password"
                                placeholder="กรอกรหัสผ่านของคุณ"
                                className="pl-10"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="pt-2">
                            <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
                                เข้าสู่ระบบ
                            </Button>
                        </div>
                    </form>

                    <div className="mt-6 text-center text-sm text-slate-600">
                        ยังไม่มีบัญชีผู้ใช้?{' '}
                        <Link to="/register" className="font-semibold text-[var(--theme-blue-light)] hover:text-[var(--theme-blue)] transition-colors">
                            ลงทะเบียนที่นี่
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
