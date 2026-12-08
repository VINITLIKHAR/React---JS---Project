import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from "../pages/Home"
import Login from "../pages/Login"
import Register from "../pages/Register"            // NEW
import Profile from "../pages/Profile"              // NEW
import ProtectedRoute from "./ProtectedRoute"       // NEW


const AppRoutes = () => {
  return (
    <div>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />         {/* NEW */}

          {/* NEW: everything inside is protected */}
          <Route element={<ProtectedRoute />}>
            <Route path='/profile' element={<Profile />} />
          </Route>
        </Routes>
    </div>
  )
}

export default AppRoutes