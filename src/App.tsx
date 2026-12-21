import { useEffect, useState } from 'react';
import { AppView } from './types';
import { useInstituteStore } from './store/useInstituteStore';
import { PublicWebsite } from './components/PublicWebsite';
import { LoginView } from './components/LoginView';
import { StudentPortal } from './components/StudentPortal';
import { AdminConsole } from './components/AdminConsole';

export default function App() {
  const store = useInstituteStore();
  const [view, setView] = useState<AppView>('public');
  const [loginTab, setLoginTab] = useState<'student' | 'admin'>('student');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (message: string) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const openLogin = (tab: 'student' | 'admin') => {
    setLoginTab(tab);
    setView('login');
    window.scrollTo({ top: 0 });
  };

  const openPortal = () => {
    if (!store.session) {
      openLogin('student');
      return;
    }
    setView(store.session.role === 'admin' ? 'admin' : 'student');
    window.scrollTo({ top: 0 });
  };

  const handleGoToInquiry = () => {
    setView('public');
    window.setTimeout(() => {
      document.getElementById('inquire')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const loggedInStudent =
    store.session?.role === 'student'
      ? store.data.students.find((s) => s.id === store.session?.studentId)
      : null;

  return (
    <>
      {view === 'public' && (
        <PublicWebsite
          courses={store.data.courses}
          settings={store.data.settings}
          session={store.session}
          totalStudentsCount={store.data.students.length}
          onOpenLogin={openLogin}
          onOpenPortal={openPortal}
          onSubmitInquiry={(payload) => {
            const record = store.submitInquiry(payload);
            notify(`Inquiry ${record.refCode} submitted.`);
            return record;
          }}
        />
      )}

      {view === 'login' && (
        <LoginView
          initialTab={loginTab}
          settings={store.data.settings}
          onLoginStudent={store.loginStudent}
          onLoginAdmin={store.loginAdmin}
          onSuccess={(role) => {
            setView(role === 'admin' ? 'admin' : 'student');
            window.scrollTo({ top: 0 });
          }}
          onBackHome={() => {
            setView('public');
            window.scrollTo({ top: 0 });
          }}
          onGoToInquiry={handleGoToInquiry}
        />
      )}

      {view === 'student' && loggedInStudent && (
        <StudentPortal
          student={loggedInStudent}
          data={store.data}
          onToggleModule={store.toggleStudentModule}
          onLogout={() => {
            store.logout();
            setView('public');
          }}
          onGoToWebsite={() => {
            setView('public');
            window.scrollTo({ top: 0 });
          }}
        />
      )}

      {view === 'student' && !loggedInStudent && (
        <LoginView
          initialTab="student"
          settings={store.data.settings}
          onLoginStudent={store.loginStudent}
          onLoginAdmin={store.loginAdmin}
          onSuccess={(role) => setView(role === 'admin' ? 'admin' : 'student')}
          onBackHome={() => setView('public')}
          onGoToInquiry={handleGoToInquiry}
        />
      )}

      {view === 'admin' && store.session?.role === 'admin' && (
        <AdminConsole
          data={store.data}
          onAddCourse={store.addCourse}
          onUpdateCourse={store.updateCourse}
          onDeleteCourse={store.deleteCourse}
          onAddStudent={store.addStudent}
          onUpdateStudent={store.updateStudent}
          onDeleteStudent={store.deleteStudent}
          onUpdateInquiry={store.updateInquiry}
          onDeleteInquiry={store.deleteInquiry}
          onSaveAttendanceBatch={store.saveAttendanceBatch}
          onAddPayment={store.addPayment}
          onDeletePayment={store.deletePayment}
          onAddExamResult={store.addExamResult}
          onDeleteExamResult={store.deleteExamResult}
          onAddNotice={store.addNotice}
          onDeleteNotice={store.deleteNotice}
          onUpdateSettings={store.updateSettings}
          onResetDemoData={() => {
            store.resetDemoData();
            setView('public');
            notify('Demo data restored.');
          }}
          onLogout={() => {
            store.logout();
            setView('public');
          }}
          onGoToWebsite={() => {
            setView('public');
            window.scrollTo({ top: 0 });
          }}
          onNotify={notify}
        />
      )}

      {view === 'admin' && store.session?.role !== 'admin' && (
        <LoginView
          initialTab="admin"
          settings={store.data.settings}
          onLoginStudent={store.loginStudent}
          onLoginAdmin={store.loginAdmin}
          onSuccess={(role) => setView(role === 'admin' ? 'admin' : 'student')}
          onBackHome={() => setView('public')}
          onGoToInquiry={handleGoToInquiry}
        />
      )}

      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 rounded-lg border border-slate-800 bg-[#0F172A] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </>
  );
}
