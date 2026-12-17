import React from "react";
import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";

const Rating = ({ value = 0, showValue = true }) => {
  const stars = [1, 2, 3, 4, 5].map((n) => {
    if (value >= n) return <FaStar key={n} />;
    if (value >= n - 0.5) return <FaStarHalfAlt key={n} />;
    return <FaRegStar key={n} />;
  });

  return (
    <span className="text-warning d-inline-flex align-items-center gap-1">
      {stars}
      {showValue && (
        <small className="text-muted ms-1">
          {value ? value.toFixed(1) : "New"}
        </small>
      )}
    </span>
  );
};

export default Rating;
