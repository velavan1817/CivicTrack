import { useEffect, useRef } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen = ({ onFinish }: SplashScreenProps) => {
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    const timer = setTimeout(() => {
      onFinishRef.current?.();
    }, 1800);

    const handleKeyDown = () => onFinishRef.current?.();
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div
      onClick={onFinish}
      className="min-h-screen w-full flex flex-col items-center justify-center bg-white cursor-pointer select-none px-6"
      role="region"
      aria-label="CivicTrack Introduction Screen"
    >
      <div className="flex flex-col items-center text-center animate-fade-in">
        <div className="relative w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center">
          <div className="absolute inset-0 w-full h-full flex items-center justify-center animate-orbit-rotate pointer-events-none">
            <svg className="w-full h-full" viewBox="0 0 200 200" fill="none" aria-hidden="true">
              <circle
                cx="100"
                cy="100"
                r="76"
                stroke="#176B5B"
                strokeWidth="2.5"
                strokeDasharray="120 360"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="relative z-10 w-26 h-26 rounded-full bg-linear-to-b from-[#176B5B] to-[#125649] border-2 border-white shadow-md flex items-center justify-center text-white select-none animate-core-breathe">
            <span className="font-syne text-lg font-bold tracking-tight text-white">
              CivicTrack
            </span>
          </div>
        </div>

        <p className="font-outfit text-sm sm:text-base text-[#1F2A28] font-normal tracking-wide mt-6">
          Societal Engagement &amp; Civic Action
        </p>
        <p className="font-outfit text-xs text-[#5C726E] mt-2">
          Click anywhere to continue
        </p>
      </div>
    </div>
  );
};

export default SplashScreen;
