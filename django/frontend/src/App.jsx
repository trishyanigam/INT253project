import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import Landing from './pages/Landing.jsx'
import Home from './pages/Home.jsx'
import Explore from './pages/Explore.jsx'
import DestinationDetail from './pages/DestinationDetail.jsx'
import PlanTrip from './pages/PlanTrip.jsx'
import Stays from './pages/Stays.jsx'
import ListingDetail from './pages/ListingDetail.jsx'
import MyTravel from './pages/MyTravel.jsx'
import Profile from './pages/Profile.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import NotFound from './pages/NotFound.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

export default function App() {
  const { pathname } = useLocation()
  const hideFooter = pathname === '/login' || pathname === '/register'
  return (
    <div className="min-h-screen flex flex-col bg-cream-50">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Everything below requires sign-in */}
          <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/explore" element={<ProtectedRoute><Explore /></ProtectedRoute>} />
          <Route path="/destinations/:slug" element={<ProtectedRoute><DestinationDetail /></ProtectedRoute>} />
          <Route path="/plan" element={<ProtectedRoute><PlanTrip /></ProtectedRoute>} />
          <Route path="/stays" element={<ProtectedRoute><Stays /></ProtectedRoute>} />
          <Route path="/listings/:slug" element={<ProtectedRoute><ListingDetail /></ProtectedRoute>} />
          <Route path="/my-travel/*" element={<ProtectedRoute><MyTravel /></ProtectedRoute>} />
          <Route path="/profile/*" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!hideFooter && <Footer />}
    </div>
  )
}
