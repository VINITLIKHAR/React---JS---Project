import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Container, Nav, NavDropdown, Navbar } from "react-bootstrap";
import { BsCart3, BsHeart, BsPersonCircle, BsSearch, BsShop } from "react-icons/bs";   // add BsHeart
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";

const Header = () => {
  const { totalQuantity } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState("");
  const { items: categories } = useSelector((state) => state.categories);
  const wishlistCount = useSelector((state) => state.wishlist.items.length);

  const handleSearch = (event) => {
    event.preventEvent;
    const term = searchText.trim();
    navigate(term ? `/products?search=${encodeURIComponent(term)}` : "/products");
  };

  return (
    <Navbar expand="lg" sticky="top" collapseOnSelect className="bg-white shadow-sm">
      <Container>
        <Navbar.Brand
          as={Link}
          to="/"
          className="fw-bold text-primary d-flex align-items-center gap-2"
        >
          <BsShop /> Ghanshyam Store
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="main-navbar" />

        <Navbar.Collapse id="main-navbar">
          <Nav>
            <Nav.Link as={NavLink} to="/" end>
              Home
            </Nav.Link>
            <Nav.Link as={NavLink} to="/products">
              Products
            </Nav.Link>
            <NavDropdown title="Categories" id="categories-menu" className="categories-menu">
              {categories.map((category) => (
                <NavDropdown.Item
                  key={category.id}
                  as={Link}
                  to={`/products?category_id=${category.id}`}
                >
                  {category.name}
                </NavDropdown.Item>
              ))}
              <NavDropdown.Item as={Link} to="/orders">
                My Orders
              </NavDropdown.Item>
              {categories.length > 0 && <NavDropdown.Divider />}
              <NavDropdown.Item as={Link} to="/categories">
                All categories
              </NavDropdown.Item>
            </NavDropdown>
            <Nav.Link as={Link} to="/cart" className="d-flex align-items-center gap-1">
              <BsCart3 className="fs-5" />
              <span>Cart</span>
              {totalQuantity > 0 && (
                <span className="badge rounded-pill bg-danger">{totalQuantity}</span>
              )}
            </Nav.Link>

            <Nav.Link as={Link} to="/wishlist" className="d-flex align-items-center gap-1">
              <BsHeart className="fs-5" />
              <span>Wishlist</span>
              {wishlistCount > 0 && (
                <span className="badge rounded-pill bg-secondary">{wishlistCount}</span>
              )}
            </Nav.Link>

          </Nav>


          {/* NEW: search bar */}
          <form
            className="flex-grow-1 mx-lg-4 my-2 my-lg-0"
            role="search"
            onSubmit={handleSearch}
          >
            <div className="input-group">
              <input
                type="search"
                className="form-control"
                placeholder="Search products..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />

              <button className="btn btn-primary" type="submit" aria-label="Search">
                <BsSearch />
              </button>
            </div>
          </form>

          <Nav className="align-items-lg-center gap-lg-2">
            {isAuthenticated ? (
              <NavDropdown
                id="user-menu"
                align="end"
                title={
                  <>
                    <BsPersonCircle className="me-1" />
                    {user?.name}
                  </>
                }
              >
                <NavDropdown.Item as={Link} to="/profile">
                  My Profile
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={logout}>Logout</NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <Nav.Link as={Link} to="/login">
                  Login
                </Nav.Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Register
                </Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;