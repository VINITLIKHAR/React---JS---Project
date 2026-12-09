import { useEffect } from "react";
import { Carousel } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { fetchHomeData } from "../redux/homeSlice";
import ProductCard from "../components/ProductCard";

const Home = () => {
  const dispatch = useDispatch();
  const { banners, offers, categories, bestSellers, loading, error } = useSelector(
    (state) => state.home
  );

  useEffect(() => {
    dispatch(fetchHomeData());
  }, [dispatch]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger d-flex justify-content-between align-items-center">
          <span>{error}</span>
          <button
            className="btn btn-sm btn-outline-danger"
            onClick={() => dispatch(fetchHomeData())}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {banners.length > 0 && (
        <Carousel>
          {banners.map((banner) => (
            <Carousel.Item key={banner.id}>
              <img
                src={banner.image}
                alt={banner.title}
                className="d-block w-100 banner-img"
              />
              {banner.title && (
                <Carousel.Caption className="bg-dark bg-opacity-50 rounded mb-3 py-2">
                  <h5 className="mb-0">{banner.title}</h5>
                </Carousel.Caption>
              )}
            </Carousel.Item>
          ))}
        </Carousel>
      )}

      <div className="container py-4">
        {offers.length > 0 && (
          <section className="mb-5">
            <h4 className="mb-3">Featured Offers</h4>
            <div className="row g-3">
              {offers.map((offer) => (
                <div className="col-12 col-md-4" key={offer.id}>
                  <div className="card h-100 border-0 shadow-sm">
                    <img
                      src={offer.image}
                      alt={offer.title}
                      className="card-img-top offer-img"
                    />
                    <div className="card-body">
                      <h6 className="card-title">{offer.title}</h6>
                      {offer.coupon_code && (
                        <span className="badge bg-success">
                          Code: {offer.coupon_code}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {categories
          .filter((category) => category.products.length > 0)
          .map((category) => (
            <section className="mb-5" key={category.id}>
              <h4 className="mb-3">{category.name}</h4>
              <div className="row g-3">
                {category.products.map((product) => (
                  <div className="col-6 col-md-4 col-lg-3 col-xl-2" key={product.id}>
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            </section>
          ))}

        {bestSellers.length > 0 && (
          <section className="mb-5">
            <h4 className="mb-3">Best Sellers</h4>
            <div className="row g-3">
              {bestSellers.map((product) => (
                <div className="col-6 col-md-4 col-lg-3" key={product.id}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
};

export default Home;