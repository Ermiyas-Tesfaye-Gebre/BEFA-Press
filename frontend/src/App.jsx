import { Routes, Route } from 'react-router-dom'
import Layout from './components/common/Layout'
import AdminLayout from './components/common/AdminLayout'
import ProtectedRoute from './components/auth/ProtectedRoute'

// Public Pages
import Home from './pages/Home'
import NewsPage from './pages/NewsPage'
import NewsDetail from './pages/NewsDetail'
import OpinionPage from './pages/OpinionPage'
import OpinionDetail from './pages/OpinionDetail'
import CategoryPage from './pages/CategoryPage'
import SearchResults from './pages/SearchResults'
import Login from './pages/Login'
import Register from './pages/Register'
import VerifyOtp from './pages/VerifyOtp'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Profile from './pages/Profile'

// Static Pages
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import CareersPage from './pages/CareersPage'
import AdvertisePage from './pages/AdvertisePage'
import PrivacyPage from './pages/PrivacyPage'
import TermsPage from './pages/TermsPage'
import CookiePage from './pages/CookiePage'
import DonatePage from './pages/DonatePage'

// Admin Pages
import Dashboard from './pages/admin/Dashboard'
import NewsManagement from './pages/admin/NewsManagement'
import OpinionManagement from './pages/admin/OpinionManagement'
import CommentModeration from './pages/admin/CommentModeration'
import UserManagement from './pages/admin/UserManagement'
import AdManagement from './pages/admin/AdManagement'
import CategoryManagement from './pages/admin/CategoryManagement'
import Analytics from './pages/admin/Analytics'
import Notifications from './pages/admin/Notifications'
import Settings from './pages/admin/Settings'
import SocialMediaSettings from './pages/admin/SocialMediaSettings'
import CloudinarySettings from './pages/admin/CloudinarySettings'

// Intellectual Pages
import MyOpinions from './pages/intellectual/MyOpinions'
import ChatPage from './pages/intellectual/ChatPage';
import CreateOpinion from './pages/intellectual/CreateOpinion'
import EditOpinion from './pages/intellectual/EditOpinion'
import ContributorVerification from './pages/intellectual/ContributorVerification'
import GlobalTracker from './components/common/GlobalTracker'

function App() {
  return (
    <>
      <GlobalTracker />
      <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="news" element={<NewsPage />} />
        <Route path="news/:slug" element={<NewsDetail />} />
        <Route path="opinions" element={<OpinionPage />} />
        <Route path="opinions/id/:id" element={<OpinionDetail />} />
        <Route path="opinions/:slug" element={<OpinionDetail />} />
        <Route path="category/:slug" element={<CategoryPage />} />
        <Route path="search" element={<SearchResults />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="verify-otp" element={<VerifyOtp />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        
        {/* Static Pages */}
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="careers" element={<CareersPage />} />
        <Route path="advertise" element={<AdvertisePage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="terms" element={<TermsPage />} />
        <Route path="cookies" element={<CookiePage />} />
        <Route path="donate" element={<DonatePage />} />

        {/* Protected Profile Route */}
        <Route 
          path="profile" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />
        
        {/* Intellectual Routes (Protected) */}
        <Route 
          path="contributor-verification" 
          element={
            <ProtectedRoute roles={['ROLE_INTELLECTUAL', 'ROLE_ADMIN', 'ROLE_SUPER_ADMIN']}>
              <ContributorVerification />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="my-opinions" 
          element={
            <ProtectedRoute roles={['ROLE_INTELLECTUAL', 'ROLE_ADMIN', 'ROLE_SUPER_ADMIN']}>
              <MyOpinions />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="chat" 
          element={
            <ProtectedRoute roles={['ROLE_INTELLECTUAL', 'ROLE_ADMIN', 'ROLE_SUPER_ADMIN']}>
              <ChatPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="my-opinions/create" 
          element={
            <ProtectedRoute roles={['ROLE_INTELLECTUAL', 'ROLE_ADMIN', 'ROLE_SUPER_ADMIN']}>
              <CreateOpinion />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="my-opinions/:id/edit" 
          element={
            <ProtectedRoute roles={['ROLE_INTELLECTUAL', 'ROLE_ADMIN', 'ROLE_SUPER_ADMIN']}>
              <EditOpinion />
            </ProtectedRoute>
          } 
        />
      </Route>

      {/* Admin Routes */}
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute roles={['ROLE_ADMIN', 'ROLE_SUPER_ADMIN', 'ROLE_EDITOR']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="news" element={<NewsManagement />} />
        <Route path="opinions" element={<OpinionManagement />} />
        <Route path="comments" element={<CommentModeration />} />
        <Route path="users" element={<UserManagement />} />
        <Route
          path="verifications"
          element={<UserManagement initialTab="intellectuals" initialVerificationStatus="PENDING_REVIEW" />}
        />
        <Route path="ads" element={<AdManagement />} />
        <Route path="categories" element={<CategoryManagement />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="settings" element={<Settings />} />
        <Route path="social" element={<SocialMediaSettings />} />
        <Route path="cloudinary" element={<CloudinarySettings />} />
      </Route>
    </Routes>
    </>
  )
}

export default App

