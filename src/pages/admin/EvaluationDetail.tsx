import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../../components/Card';
import { Badge } from '../../components/Badge';
import { ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import Swal from 'sweetalert2';

import { TopicsTab } from './components/TopicsTab';
import { AssignmentsTab } from './components/AssignmentsTab';
import { ResultsTab } from './components/ResultsTab';

export const AdminEvaluationDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'TOPICS' | 'ASSIGNMENTS' | 'RESULTS'>('TOPICS');

    const [evaluation, setEvaluation] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchEvalDetails = async () => {
            try {
                const res = await api.get(`/admin/evaluations/${id}`);
                setEvaluation(res.data);
            } catch (error) {
                Swal.fire('Error', 'Failed to load evaluation details', 'error');
                navigate('/admin/evaluations');
            } finally {
                setIsLoading(false);
            }
        };
        fetchEvalDetails();
    }, [id, navigate]);

    if (isLoading) return <div className="text-center p-8">Loading details...</div>;
    if (!evaluation) return null;

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/admin/evaluations')}
                    className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-600"
                >
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">{evaluation.title}</h1>
                        <Badge variant={evaluation.status === 'OPEN' ? 'success' : evaluation.status === 'CLOSED' ? 'danger' : 'default'}>
                            {evaluation.status}
                        </Badge>
                    </div>
                    <p className="text-slate-500 mt-1">Manage topics, indicators, and assignments</p>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-1 flex items-center space-x-1 w-full max-w-md">
                {(['TOPICS', 'ASSIGNMENTS', 'RESULTS'] as const).map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === tab
                            ? 'bg-[var(--theme-blue-light)] text-white shadow'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                            }`}
                    >
                        {tab === 'TOPICS' && 'Topics & Indicators'}
                        {tab === 'ASSIGNMENTS' && 'Assignments'}
                        {tab === 'RESULTS' && 'Results'}
                    </button>
                ))}
            </div>

            <Card className="min-h-[400px]">
                <CardContent className="p-6">
                    {activeTab === 'TOPICS' && <TopicsTab evaluationId={Number(id)} />}
                    {activeTab === 'ASSIGNMENTS' && <AssignmentsTab evaluationId={Number(id)} />}
                    {activeTab === 'RESULTS' && <ResultsTab evaluationId={Number(id)} />}
                </CardContent>
            </Card>
        </div>
    );
};
