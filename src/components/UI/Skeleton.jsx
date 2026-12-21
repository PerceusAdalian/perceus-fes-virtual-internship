import React from "react";

const Skeleton = ({ width, height, borderRadius, style }) => (
  <div
    aria-hidden="true"
    className="skeleton-box"
    style={{
      width,
      height,
      borderRadius,
      ...style,
    }}
  />
);

export default Skeleton;
