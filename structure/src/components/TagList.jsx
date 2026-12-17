import React from "react";

// Tags ko chips ki tarah dikhata hai. onTagClick diya ho to click karne layak ban jaate hain.
const TagList = ({ tags = [], max, onTagClick }) => {
  const shown = max ? tags.slice(0, max) : tags;
  if (!shown.length) return null;

  return (
    <div className="d-flex flex-wrap gap-1">
      {shown.map((t) =>
        onTagClick ? (
          <button key={t} type="button" className="tag-chip" onClick={() => onTagClick(t)}>
            #{t}
          </button>
        ) : (
          <span key={t} className="tag-chip">#{t}</span>
        ),
      )}
      {max && tags.length > max && <span className="tag-chip tag-more">+{tags.length - max}</span>}
    </div>
  );
};

export default TagList;
