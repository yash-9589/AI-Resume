import React from 'react';

const LoadingSkeleton = () => {
  return (
    <div className="animate-pulse">
      <div className="h-4 bg-base-300 rounded w-3/4 mb-4"></div>
      <div className="h-4 bg-base-300 rounded w-1/2 mb-4"></div>
      <div className="h-4 bg-base-300 rounded w-5/6 mb-4"></div>
      <div className="h-4 bg-base-300 rounded w-2/3"></div>
    </div>
  );
};

export default LoadingSkeleton;