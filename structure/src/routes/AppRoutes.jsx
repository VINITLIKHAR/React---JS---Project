import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from "../pages/Home"
import Products from "../pages/Products"
import ProductDetail from "../pages/ProductDetail"
import Posts from "../pages/Posts"
import PostDetail from "../pages/PostDetail"
import Todos from "../pages/Todos"
import TodoDetail from "../pages/TodoDetail"
import Header from "../components/Header"
import Footer from "../components/Footer"

const AppRoutes = () => {
  return (
    <div className="app-wrapper">
      <Header />
      <main className="app-main">
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/products' element={<Products />} />
          <Route path='/products/:id' element={<ProductDetail />} />
          <Route path='/posts' element={<Posts />} />
          <Route path='/posts/:id' element={<PostDetail />} />
          <Route path='/todos' element={<Todos />} />
          <Route path='/todos/:id' element={<TodoDetail />} />
          <Route path='*' element={<div className="text-center py-5"><h3>404 - Page not found</h3></div>} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default AppRoutes
