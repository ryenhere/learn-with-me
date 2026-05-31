import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { SubscriptionProvider } from "./context/SubscriptionContext";
import { UsageProvider } from "./context/UsageContext";
import { ToastProvider } from "./components/ToastProvider";
import ProtectedRoute from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import AITutor from "./pages/AITutor";
import Summarizer from "./pages/Summarizer";
import Quiz from "./pages/Quiz";
import Flashcards from "./pages/Flashcards";
import Documents from "./pages/Documents";
import Planner from "./pages/Planner";
import Analytics from "./pages/Analytics";
import Pricing from "./pages/Pricing";
import Checkout from "./pages/Checkout";
import Settings from "./pages/Settings";
import StudyRoadmap from "./pages/StudyRoadmap";
import HomeworkSolver from "./pages/HomeworkSolver";
import CognitiveMirror from "./pages/CognitiveMirror";
import WeaknessPrediction from "./pages/WeaknessPrediction";
import ExamSimulator from "./pages/ExamSimulator";
import MemoryTeacher from "./pages/MemoryTeacher";
import ChallengeMode from "./pages/ChallengeMode";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <AuthProvider>
      <SubscriptionProvider>
        <UsageProvider>
          <ToastProvider>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/ai-tutor" element={<ProtectedRoute><AITutor /></ProtectedRoute>} />
              <Route path="/summarizer" element={<ProtectedRoute><Summarizer /></ProtectedRoute>} />
              <Route path="/quiz" element={<ProtectedRoute><Quiz /></ProtectedRoute>} />
              <Route path="/flashcards" element={<ProtectedRoute><Flashcards /></ProtectedRoute>} />
              <Route path="/documents" element={<ProtectedRoute><Documents /></ProtectedRoute>} />
              <Route path="/planner" element={<ProtectedRoute><Planner /></ProtectedRoute>} />
              <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
              <Route path="/study-roadmap" element={<ProtectedRoute><StudyRoadmap /></ProtectedRoute>} />
              <Route path="/homework-solver" element={<ProtectedRoute><HomeworkSolver /></ProtectedRoute>} />
              <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
              <Route path="/checkout/success" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              <Route path="/cognitive-mirror" element={<ProtectedRoute><CognitiveMirror /></ProtectedRoute>} />
              <Route path="/weakness-prediction" element={<ProtectedRoute><WeaknessPrediction /></ProtectedRoute>} />
              <Route path="/exam-simulator" element={<ProtectedRoute><ExamSimulator /></ProtectedRoute>} />
              <Route path="/memory-teacher" element={<ProtectedRoute><MemoryTeacher /></ProtectedRoute>} />
              <Route path="/challenge-mode" element={<ProtectedRoute><ChallengeMode /></ProtectedRoute>} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </ToastProvider>
        </UsageProvider>
      </SubscriptionProvider>
    </AuthProvider>
  );
}
