import React from "react";
import { Pagination as BsPagination } from "react-bootstrap";

// [1, "...", 4, 5, 6, "...", 20] jaisa list banata hai
const buildPages = (page, totalPages) => {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const result = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("...");
    result.push(p);
  });
  return result;
};

const Pagination = ({ page, totalPages, onChange }) => {
  if (totalPages <= 1) return null;

  return (
    <BsPagination className="justify-content-center flex-wrap mt-4">
      <BsPagination.Prev disabled={page === 1} onClick={() => onChange(page - 1)} />
      {buildPages(page, totalPages).map((p, i) =>
        p === "..." ? (
          <BsPagination.Ellipsis key={`e${i}`} disabled />
        ) : (
          <BsPagination.Item key={p} active={p === page} onClick={() => onChange(p)}>
            {p}
          </BsPagination.Item>
        ),
      )}
      <BsPagination.Next disabled={page === totalPages} onClick={() => onChange(page + 1)} />
    </BsPagination>
  );
};

export default Pagination;
