import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { Home } from './pages/home/Home';
import { ProtectedLayout } from './components/ProtectedLayout';
import { AdminEvaluations } from './pages/admin/Evaluations';
import { AdminEvaluationDetail } from './pages/admin/EvaluationDetail';
import { EvaluatorEvaluations } from './pages/evaluator/Evaluations';
import { EvaluatorAssignmentList } from './pages/evaluator/AssignmentList';
import { EvaluatorScoringForm } from './pages/evaluator/AssignmentForm';
import { EvaluatorAssignmentResult } from './pages/evaluator/AssignmentResult';
import { EvaluateeEvaluations } from './pages/evaluatee/Evaluations';
import { EvaluateeDetail } from './pages/evaluatee/EvaluateeDetail';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes for All Authenticated Users */}
          <Route element={<ProtectedLayout />}>
            <Route path="/home" element={<Home />} />
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedLayout allowedRoles={['ADMIN']} />}>
            <Route path="/admin/evaluations" element={<AdminEvaluations />} />
            <Route path="/admin/evaluations/:id" element={<AdminEvaluationDetail />} />
          </Route>

          {/* Evaluator Routes */}
          <Route element={<ProtectedLayout allowedRoles={['EVALUATOR']} />}>
            <Route path="/evaluator/evaluations" element={<EvaluatorEvaluations />} />
            <Route path="/evaluator/evaluations/:id" element={<EvaluatorAssignmentList />} />
            <Route path="/evaluator/assignment/:id" element={<EvaluatorScoringForm />} />
            <Route path="/evaluator/assignment/:id/result" element={<EvaluatorAssignmentResult />} />
          </Route>

          {/* Evaluatee Routes */}
          <Route element={<ProtectedLayout allowedRoles={['EVALUATEE']} />}>
            <Route path="/me/evaluations" element={<EvaluateeEvaluations />} />
            <Route path="/me/evaluations/:id" element={<EvaluateeDetail />} />
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
