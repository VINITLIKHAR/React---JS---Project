import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from "../components/Layout"
import Home from "../pages/Home"
import Products from "../pages/Products"
import ProductDetails from "../pages/ProductDetails"      // NEW
import Categories from "../pages/Categories"
import Login from "../pages/Login"
import Register from "../pages/Register"
import Profile from "../pages/Profile"
import Cart from "../pages/Cart"
import ProtectedRoute from "./ProtectedRoute"
import Checkout from "../pages/Checkout"
import Wishlist from "../pages/Wishlist"
import Orders from "../pages/Orders"                                   // NEW
import OrderDetails from "../pages/OrderDetails"



const AppRoutes = () => {
  return (
    <div>
      <Routes>
        <Route path='/login' element={<Login />} />
        <Route path='/register' element={<Register />} />

        <Route element={<Layout />}>
          <Route path='/' element={<Home />} />
          <Route path='/products' element={<Products />} />
          <Route path='/products/:id' element={<ProductDetails />} />    {/* NEW */}
          <Route path='/categories' element={<Categories />} />

          <Route element={<ProtectedRoute />}>
            <Route path='/profile' element={<Profile />} />
            <Route path='/profile' element={<Profile />} />
            <Route path='/cart' element={<Cart />} />
            <Route path='/checkout' element={<Checkout />} />
            <Route path='/wishlist' element={<Wishlist />} />
            <Route path='/orders' element={<Orders />} />                          {/* NEW */}
            <Route path='/orders/:id' element={<OrderDetails />} />
          </Route>
        </Route>
      </Routes>
    </div>
  )
}

export default AppRoutes