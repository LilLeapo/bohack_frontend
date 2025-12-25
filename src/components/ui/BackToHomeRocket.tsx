import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const BackToHomeRocket = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // 判断是否应该显示小火箭
    // 排除首页 "/" 和 live 页面 "/live"
    const shouldShow = location.pathname !== '/' && location.pathname !== '/live';
    setIsVisible(shouldShow);
  }, [location.pathname]);

  const handleClick = () => {
    navigate('/');
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 20 }}
          whileHover={{ scale: 1.1, rotate: -10 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleClick}
          className="fixed bottom-8 right-8 z-50 flex items-center justify-center w-14 h-14 bg-gradient-to-br from-accent-purple to-accent-pink rounded-full shadow-lg hover:shadow-xl transition-shadow duration-300 group"
          aria-label="返回首页"
          title="返回首页"
        >
          <motion.div
            animate={{
              y: [0, -3, 0],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-white"
            >
              {/* 火箭主体 */}
              <path
                d="M12 2L6 10H10V16L12 22L14 16V10H18L12 2Z"
                fill="currentColor"
                className="group-hover:fill-yellow-300 transition-colors duration-300"
              />
              {/* 火焰效果 */}
              <motion.path
                d="M10 16L9 19L12 18L15 19L14 16"
                fill="#FFA500"
                className="opacity-80"
                animate={{
                  opacity: [0.6, 1, 0.6],
                  scale: [0.9, 1.1, 0.9],
                }}
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            </svg>
          </motion.div>
          
          {/* 光晕效果 */}
          <motion.div
            className="absolute inset-0 rounded-full bg-gradient-to-br from-accent-purple/40 to-accent-pink/40 blur-md"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export default BackToHomeRocket;

