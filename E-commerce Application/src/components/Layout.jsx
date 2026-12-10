import { useEffect } from "react";                              // NEW
import { Outlet } from "react-router-dom";
import { useDispatch } from "react-redux";                      // NEW
import { fetchCategories } from "../redux/categorySlice";       // NEW
import Header from "./Header";
import Footer from "./Footer";

const Layout = () => {
  const dispatch = useDispatch();                               // NEW

  useEffect(() => {                                             // NEW
    dispatch(fetchCategories());
  }, [dispatch]);

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;