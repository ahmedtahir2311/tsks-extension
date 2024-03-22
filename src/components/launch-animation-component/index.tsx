import React, { useEffect, useRef } from 'react';
import lottie from 'lottie-web';
import animationData from '../../assets/animation/launch-animatio.json'

const LaunchAnimationComponent = () => {
  const containerRef = useRef(null);

  useEffect(() => {
    // Initialize Lottie
    const anim = lottie.loadAnimation({
      container: containerRef.current,
      animationData: animationData,
      renderer: 'svg', 
      loop: true, 
      autoplay: true, 
    });
    return () => {
      anim.destroy(); 
    };
  }, []);

  return <div ref={containerRef} style={{ width: '300px', height: '300px' }} />;
};

export default LaunchAnimationComponent;
