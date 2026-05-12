import React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './Pages/Login'
import Signup from './Pages/Signup'
import useGetCurrentUser from './customeHooks/GetCurrentUser'
import { useSelector } from 'react-redux'
import Home from './Pages/Home'
import Profile from './Pages/Profile'

const App = () => {

  useGetCurrentUser()

  const { userData } = useSelector(state => state.user)

  return (
    <Routes>

      {/* Public Routes */}
      <Route
        path="/login"
        element={!userData ? <Login /> : <Navigate to="/" />}
      />

      <Route
        path="/signup"
        element={!userData ? <Signup /> : <Navigate to="/" />}
      />

      {/* Protected Routes */}
      <Route
        path="/"
        element={userData ? <Home /> : <Navigate to="/login" />}
      />

      <Route
        path="/profile"
        element={userData ? <Profile /> : <Navigate to="/login" />}
      />

    </Routes>
  )
}

export default App