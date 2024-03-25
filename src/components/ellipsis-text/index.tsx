import React from 'react';

const Index = ({ backClass, text, maxWords = 30 }) => {
  // Check if the number of characters exceeds the maximum allowed
  const isOverflowing = text?.length > maxWords;

  // If overflow, truncate the text and append ellipsis
  const truncatedText = isOverflowing ? text.slice(0, maxWords) + '...' : text;

  return (
    <p className={backClass + ` ${isOverflowing ? 'ellipsis' : ''}`}>
      {truncatedText}
    </p>
  );
};

export default Index;
