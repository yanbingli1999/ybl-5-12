import React, { useState, useEffect, useCallback, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, SkipForward } from 'lucide-react';

interface TourStep {
  id: string;
  targetId: string;
  title: string;
  description: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'step-1',
    targetId: 'material-config',
    title: '第 1 步：配置材料',
    description: '从下拉列表中选择实验材料，不同材料具有不同的热扩散系数 α，决定热量传播的快慢。也可手动拖动滑块调整扩散系数。',
    position: 'right',
  },
  {
    id: 'step-2',
    targetId: 'boundary-config',
    title: '第 2 步：设置边界',
    description: '调整四个边界（上、下、左、右）的初始温度，边界条件会持续影响整个模拟过程的温度分布。',
    position: 'right',
  },
  {
    id: 'step-3',
    targetId: 'heat-canvas',
    title: '第 3 步：绘制热源',
    description: '在画布上点击或拖动鼠标绘制初始热源区域。可切换加热/冷却模式，调整画笔大小和温度，创造你想要的初始温度场。',
    position: 'top',
  },
  {
    id: 'step-4',
    targetId: 'run-simulation',
    title: '第 4 步：运行模拟',
    description: '点击绿色播放按钮启动热扩散模拟。你可以随时暂停、单步执行或重置，观察温度随时间的扩散过程。',
    position: 'top',
  },
  {
    id: 'step-5',
    targetId: 'save-snapshot',
    title: '第 5 步：保存快照',
    description: '在模拟过程中点击"保存快照"记录当前温度分布，方便后续对比分析不同时刻的热扩散状态。',
    position: 'top',
  },
];

interface TourGuideProps {
  isOpen: boolean;
  onClose: () => void;
  onFinish: () => void;
  initialStep?: number;
}

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const TourGuide: React.FC<TourGuideProps> = ({
  isOpen,
  onClose,
  onFinish,
  initialStep = 0,
}) => {
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [targetRect, setTargetRect] = useState<Rect | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const animationRef = useRef<number | null>(null);

  const updatePosition = useCallback(() => {
    const step = TOUR_STEPS[currentStep];
    if (!step) return;

    const element = document.querySelector(`[data-tour-id="${step.targetId}"]`);
    if (!element) {
      setTargetRect(null);
      setTooltipPosition(null);
      return;
    }

    const rect = element.getBoundingClientRect();
    const padding = 8;
    const paddedRect: Rect = {
      top: rect.top - padding,
      left: rect.left - padding,
      width: rect.width + padding * 2,
      height: rect.height + padding * 2,
    };
    setTargetRect(paddedRect);

    const tooltipWidth = 360;
    const tooltipHeight = 220;
    const gap = 16;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let left = 0;
    let top = 0;
    const position = step.position || 'bottom';

    switch (position) {
      case 'top':
        left = paddedRect.left + paddedRect.width / 2 - tooltipWidth / 2;
        top = paddedRect.top - tooltipHeight - gap;
        if (top < 16) {
          top = paddedRect.top + paddedRect.height + gap;
        }
        break;
      case 'bottom':
        left = paddedRect.left + paddedRect.width / 2 - tooltipWidth / 2;
        top = paddedRect.top + paddedRect.height + gap;
        if (top + tooltipHeight > viewportHeight - 16) {
          top = paddedRect.top - tooltipHeight - gap;
        }
        break;
      case 'left':
        left = paddedRect.left - tooltipWidth - gap;
        top = paddedRect.top + paddedRect.height / 2 - tooltipHeight / 2;
        if (left < 16) {
          left = paddedRect.left + paddedRect.width + gap;
        }
        break;
      case 'right':
        left = paddedRect.left + paddedRect.width + gap;
        top = paddedRect.top + paddedRect.height / 2 - tooltipHeight / 2;
        if (left + tooltipWidth > viewportWidth - 16) {
          left = paddedRect.left - tooltipWidth - gap;
        }
        break;
    }

    left = Math.max(16, Math.min(left, viewportWidth - tooltipWidth - 16));
    top = Math.max(16, Math.min(top, viewportHeight - tooltipHeight - 16));

    setTooltipPosition({ top, left });
  }, [currentStep]);

  useEffect(() => {
    if (!isOpen) return;

    updatePosition();

    const handleResize = () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      animationRef.current = requestAnimationFrame(updatePosition);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleResize, true);

    const intervalId = setInterval(updatePosition, 200);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleResize, true);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      clearInterval(intervalId);
    };
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (!isOpen) {
      setCurrentStep(initialStep);
    } else {
      setCurrentStep(initialStep);
    }
  }, [isOpen, initialStep]);

  const handleNext = useCallback(() => {
    if (currentStep < TOUR_STEPS.length - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      onFinish();
    }
  }, [currentStep, onFinish]);

  const handlePrev = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((s) => s - 1);
    }
  }, [currentStep]);

  const handleSkip = useCallback(() => {
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose, handleNext, handlePrev]);

  if (!isOpen) return null;

  const step = TOUR_STEPS[currentStep];

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none">
      {targetRect && (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ zIndex: 1 }}
        >
          <defs>
            <mask id="tour-mask">
              <rect width="100%" height="100%" fill="white" />
              <rect
                x={targetRect.left}
                y={targetRect.top}
                width={targetRect.width}
                height={targetRect.height}
                rx="12"
                ry="12"
                fill="black"
              />
            </mask>
          </defs>
          <rect
            width="100%"
            height="100%"
            fill="rgba(0, 0, 0, 0.65)"
            mask="url(#tour-mask)"
            style={{ backdropFilter: 'blur(2px)' }}
          />
        </svg>
      )}

      {targetRect && (
        <div
          className="absolute rounded-xl pointer-events-none"
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
            boxShadow:
              '0 0 0 3px rgba(59, 130, 246, 0.9), 0 0 32px rgba(59, 130, 246, 0.6), inset 0 0 24px rgba(59, 130, 246, 0.15)',
            zIndex: 2,
            animation: 'tourPulse 2s ease-in-out infinite',
          }}
        />
      )}

      {tooltipPosition && (
        <div
          className="absolute bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden pointer-events-auto"
          style={{
            top: tooltipPosition.top,
            left: tooltipPosition.left,
            width: 360,
            zIndex: 3,
            animation: 'tourFadeIn 0.25s ease-out',
          }}
        >
          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-white text-sm font-semibold">
                {step.title}
              </span>
            </div>
            <button
              onClick={handleSkip}
              className="text-white/80 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
              title="关闭引导"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5">
            <p className="text-slate-300 text-sm leading-relaxed">
              {step.description}
            </p>

            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-center gap-1.5">
                {TOUR_STEPS.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all duration-200 ${
                      i === currentStep
                        ? 'w-6 bg-blue-500'
                        : i < currentStep
                        ? 'w-1.5 bg-blue-500/60'
                        : 'w-1.5 bg-slate-600'
                    }`}
                  />
                ))}
                <span className="ml-2 text-xs text-slate-500 font-mono">
                  {currentStep + 1}/{TOUR_STEPS.length}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <button
                  onClick={handleSkip}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-300 text-sm font-medium transition-all"
                >
                  <SkipForward className="w-4 h-4" />
                  跳过
                </button>

                <div className="flex items-center gap-2">
                  {currentStep > 0 && (
                    <button
                      onClick={handlePrev}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition-all"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      上一步
                    </button>
                  )}

                  <button
                    onClick={handleNext}
                    className="flex items-center gap-1 px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-all shadow-lg shadow-blue-600/30"
                  >
                    {currentStep === TOUR_STEPS.length - 1 ? '完成' : '下一步'}
                    {currentStep < TOUR_STEPS.length - 1 && (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes tourFadeIn {
          from {
            opacity: 0;
            transform: translateY(8px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes tourPulse {
          0%, 100% {
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.9), 0 0 32px rgba(59, 130, 246, 0.6), inset 0 0 24px rgba(59, 130, 246, 0.15);
          }
          50% {
            box-shadow: 0 0 0 4px rgba(59, 130, 246, 1), 0 0 48px rgba(59, 130, 246, 0.8), inset 0 0 32px rgba(59, 130, 246, 0.25);
          }
        }
      `}</style>
    </div>
  );
};

export default TourGuide;
