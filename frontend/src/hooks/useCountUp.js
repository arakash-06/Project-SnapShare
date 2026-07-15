import { useEffect, useState } from "react";

function useCountUp(end, duration = 1200, start = 0, active = true) {
  const [count, setCount] = useState(start);

  useEffect(() => {
    if (!active) return;
    if (end === 0) {
      setCount(0);
      return;
    }

    let startTime = null;
    let frame;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(start + (end - start) * eased));

      if (progress < 1) {
        frame = requestAnimationFrame(step);
      }
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [end, duration, start, active]);

  return count;
}

export default useCountUp;
