import { useEffect, useState } from 'react';
import ConfigPanel from '@/components/ConfigPanel';
import HeatCanvas from '@/components/HeatCanvas';
import ControlBar from '@/components/ControlBar';
import Timeline from '@/components/Timeline';
import ExperimentPanel from '@/components/ExperimentPanel';
import TourGuide from '@/components/TourGuide';
import useSimulationStore from '@/store/useSimulationStore';
import api from '@/services/api';
import { Flame, HelpCircle } from 'lucide-react';

const TOUR_COMPLETED_KEY = 'heat-diffusion-tour-completed';

export default function Home() {
  const {
    setMaterials,
    setExperiments,
    setFavorites,
    setSnapshots,
    currentExperimentId,
  } = useSimulationStore();

  const [isTourOpen, setIsTourOpen] = useState(false);
  const [tourInitialStep, setTourInitialStep] = useState(0);
  const [showHelpTooltip, setShowHelpTooltip] = useState(false);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [materials, experiments, favorites] = await Promise.all([
          api.materials.getAll(),
          api.experiments.getAll(),
          api.favorites.getAll(),
        ]);
        
        setMaterials(materials);
        setExperiments(experiments);
        setFavorites(favorites);
      } catch (error) {
        console.error('加载初始数据失败:', error);
      }
    };

    loadInitialData();
  }, [setMaterials, setExperiments, setFavorites]);

  useEffect(() => {
    if (currentExperimentId) {
      const loadSnapshots = async () => {
        try {
          const snapshots = await api.snapshots.getByExperiment(currentExperimentId);
          setSnapshots(snapshots);
        } catch (error) {
          console.error('加载快照失败:', error);
        }
      };
      loadSnapshots();
    }
  }, [currentExperimentId, setSnapshots]);

  useEffect(() => {
    const tourCompleted = localStorage.getItem(TOUR_COMPLETED_KEY);
    if (!tourCompleted) {
      const timer = setTimeout(() => {
        setIsTourOpen(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleTourClose = () => {
    setIsTourOpen(false);
    localStorage.setItem(TOUR_COMPLETED_KEY, 'true');
  };

  const handleTourFinish = () => {
    setIsTourOpen(false);
    localStorage.setItem(TOUR_COMPLETED_KEY, 'true');
  };

  const handleReopenTour = (stepIndex = 0) => {
    setTourInitialStep(stepIndex);
    setShowHelpTooltip(false);
    setTimeout(() => {
      setIsTourOpen(true);
    }, 50);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 overflow-hidden">
      <header className="h-14 bg-slate-900/95 backdrop-blur-sm border-b border-slate-700 px-6 flex items-center justify-between shrink-0 relative z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
            <Flame className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">热扩散实验室</h1>
            <p className="text-xs text-slate-400">Heat Diffusion Simulator</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span className="px-2 py-1 bg-slate-800 rounded-md">v1.0.0</span>
          <div className="relative">
            <button
              onClick={() => setShowHelpTooltip(!showHelpTooltip)}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all"
              title="帮助 / 新手引导"
              data-tour-id="help-button"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
            {showHelpTooltip && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowHelpTooltip(false)}
                />
                <div className="absolute right-0 mt-2 w-72 bg-slate-800 rounded-xl shadow-2xl border border-slate-700 overflow-hidden z-[100]">
                  <div className="px-4 py-3 border-b border-slate-700">
                    <h3 className="text-sm font-semibold text-white">帮助中心</h3>
                    <p className="text-xs text-slate-400 mt-0.5">快速了解热扩散实验室</p>
                  </div>
                  <div className="p-2">
                    <button
                      onClick={() => handleReopenTour(0)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-700/80 text-left transition-all group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 group-hover:bg-blue-500/30 transition-all">
                        <Flame className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-200">重新开始新手引导</div>
                        <div className="text-xs text-slate-500">5 步快速上手全部功能</div>
                      </div>
                    </button>
                    <div className="h-px bg-slate-700 my-1" />
                    <div className="px-3 py-2 space-y-1.5">
                      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        直达步骤
                      </div>
                      {[
                        { name: '配置材料', step: 1 },
                        { name: '设置边界', step: 2 },
                        { name: '绘制热源', step: 3 },
                        { name: '运行模拟', step: 4 },
                        { name: '保存快照', step: 5 },
                      ].map((item) => (
                        <button
                          key={item.step}
                          onClick={() => handleReopenTour(item.step - 1)}
                          className="w-full flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-slate-700/60 text-left transition-all"
                        >
                          <span className="text-xs text-slate-400">
                            第 {item.step} 步：{item.name}
                          </span>
                          <span className="text-xs text-slate-600 group-hover:text-slate-400">→</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="px-4 py-2.5 border-t border-slate-700 bg-slate-800/50">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <kbd className="px-1.5 py-0.5 bg-slate-700 rounded text-slate-400 font-mono">Esc</kbd>
                      <span>关闭引导</span>
                      <span className="mx-1">·</span>
                      <kbd className="px-1.5 py-0.5 bg-slate-700 rounded text-slate-400 font-mono">←→</kbd>
                      <span>切换步骤</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <ConfigPanel />

        <div className="flex-1 flex flex-col overflow-hidden">
          <HeatCanvas />
          <Timeline />
          <ControlBar />
        </div>

        <ExperimentPanel />
      </div>

      <TourGuide
        isOpen={isTourOpen}
        onClose={handleTourClose}
        onFinish={handleTourFinish}
        initialStep={tourInitialStep}
      />
    </div>
  );
}
