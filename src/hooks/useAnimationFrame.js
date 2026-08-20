import { useRef, useEffect } from 'react';

export default function useAnimationFrame(callback) {
  const requestRef = useRef(null);
  const previousTimeRef = useRef(null);
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    function animate(time) {
      if (previousTimeRef.current !== null) {
        const dt = Math.min((time - previousTimeRef.current) / 1000, 0.05);
        callbackRef.current(dt, time);
      }
      previousTimeRef.current = time;
      requestRef.current = requestAnimationFrame(animate);
    }
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, []);
}
