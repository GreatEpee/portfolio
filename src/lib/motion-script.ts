export const STORAGE_KEY = "motion";

/**
 * Runs before the first paint. Movement is on unless the visitor paused it here
 * or asked their device for less motion.
 */
export const motionScript = `(()=>{let s=null;try{s=localStorage.getItem("${STORAGE_KEY}")}catch{}document.documentElement.dataset.motion=s||(matchMedia("(prefers-reduced-motion: reduce)").matches?"off":"on")})()`;
