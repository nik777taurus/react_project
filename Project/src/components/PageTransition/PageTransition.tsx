import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import styles from "./PageTransition.module.scss";

interface PageTransitionProps {
  children: React.ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ children }) => {
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState(location);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (location.pathname !== displayLocation.pathname) {
      setIsVisible(false);

      const timer = setTimeout(() => {
        setDisplayLocation(location);
        setIsVisible(true);
      }, 150);

      return () => clearTimeout(timer);
    }
  }, [location, displayLocation]);

  return (
    <div
      className={`${styles.wrapper} ${isVisible ? styles.visible : styles.hidden}`}
      key={displayLocation.pathname}
    >
      {children}
    </div>
  );
};
