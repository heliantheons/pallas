import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from '@/providers/AuthProvider';
import FlowExpiredDialog from '@/components/FlowExpiredDialog';

// 认证 UI 页面（Cookie 认证流程）
import HomePage from './pages/Home/index.tsx';
import AuthorizePage from './pages/Authorize/index.tsx';
import LoginPage from './pages/Login/index.tsx';
import BindingPage from './pages/Binding/index.tsx';
import TermsPage from './pages/Terms/index.tsx';
import PrivacyPage from './pages/Privacy/index.tsx';
import VerifyPage from './pages/Verify/index.tsx';
import ResetPasswordPage from './pages/ResetPassword/index.tsx';

// Iris 用户中心页面（OAuth Bearer Token 认证，挂载在 /u 子路径）
import UserLayout from './layouts/UserLayout.tsx';
import AuthCallbackPage from './pages/AuthCallback/index.tsx';
import IrisProfileInfo from './pages/Profile/components/IrisProfileInfo.tsx';
import IrisSecuritySettings from './pages/Profile/components/IrisSecuritySettings.tsx';
import IrisLinkedAccounts from './pages/Profile/components/IrisLinkedAccounts.tsx';
/**
 * 仅包裹用户中心与 OAuth 回调路由的 AuthProvider 边界，
 * 避免 OAuth Bearer 认证初始化干扰 /authorize、/login、/binding 的 Cookie 认证流。
 */
function IrisAuthBoundary() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/authorize" element={<AuthorizePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/binding" element={<BindingPage />} />
        <Route path="/verify" element={<VerifyPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />

        {/* Iris 用户中心路由（与 Aegis 同源） */}
        <Route element={<IrisAuthBoundary />}>
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/u" element={<UserLayout />}>
            <Route index element={<IrisProfileInfo />} />
            <Route path="s" element={<IrisSecuritySettings />} />
            <Route path="c" element={<IrisLinkedAccounts />} />
          </Route>
        </Route>

        {/* 旧用户中心路径兼容重定向 */}
        <Route path="/profile" element={<Navigate to="/u" replace />} />
        <Route path="/user/profile" element={<Navigate to="/u" replace />} />
        <Route path="/user/security" element={<Navigate to="/u/s" replace />} />
        <Route path="/user/linked" element={<Navigate to="/u/c" replace />} />

        <Route path="*" element={<HomePage />} />
      </Routes>
      <FlowExpiredDialog />
    </>
  );
}

export default App;
