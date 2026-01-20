import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import SignUp from './pages/SignUp'

import LoginHistory from './pages/LoginHistory'
import Trash from './pages/Trash'
import Settings from './pages/Settings'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import ResetPIN from './pages/ResetPIN'

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/dashboard" exact element={<Home type="all" />} />
        <Route path="/pinned" exact element={<Home type="pinned" />} />
        <Route path="/archive" exact element={<Home type="archive" />} />
        <Route path="/login" exact element={<Login />} />
        <Route path="/signup" exact element={<SignUp />} />
        <Route path="/history" exact element={<LoginHistory />} />
        <Route path="/trash" exact element={<Trash />} />
        <Route path="/settings" exact element={<Settings />} />
        <Route path="/forgot-password" exact element={<ForgotPassword />} />
        <Route path="/reset-password/:token" exact element={<ResetPassword />} />
        <Route path="/reset-pin/:token" exact element={<ResetPIN />} />
        <Route path="/" element={<Navigate to="/dashboard" />} />
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="colored" />
    </Router>
  )
}

export default App
