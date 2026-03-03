import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const ProtectedLayout = ({ allowedRoles }: { allowedRoles?: ('ADMIN' | 'EVALUATOR' | 'EVALUATEE')[] }) => {
    const { user, isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        // Show SweetAlert via some hook or just simple redirect
        return <Navigate to="/home" replace />;
    }

    return (
        <>
            <Navbar userRole={user?.role} userName={user?.name} />
            <main className="flex-grow w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 animate-in fade-in duration-300">
                <Outlet />
            </main>
            <Footer />
        </>
    );
};
