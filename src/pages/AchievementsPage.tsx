import React, { useState } from 'react';
import { useGame } from '../store/GameContext.js';
import { selectAchievementProgress, selectLevelProgress } from '../store/selectors.js';
import { Card } from '../components/ui/Card.js';
import { Trophy, Award, Gift } from 'lucide-react';
import { LevelRewardsSection } from '../components/game/LevelRewardsSection.js';
import { CATEGORY_HEX, getCategorySlug, isAsciiDisplay } from '../domain/themeColors.js';

export const AchievementsPage: React.FC = () => {
  const { state, now } = useGame();
  const achievements = selectAchievementProgress(state, now);
  const levelProg = selectLevelProgress(state);
  const currentLevel = levelProg.level;

  const [activeTab, setActiveTab] = useState<'achievements' | 'rewards'>('achievements');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'unlocked' | 'locked'>('all');

  const categories = [
    'all',
    'Học tập',
    'Phát triển bản thân',
    'Daily Quests',
    'Quest Packages',
    'Cửa hàng',
    'Sự kiện và Thi',
    'Bản đồ',
  ];

  const unlockedCount = achievements.filter(a => a.isUnlocked).length;

  const filteredAchievements = achievements.filter(a => {
    if (filterCategory !== 'all' && a.achievement.category !== filterCategory) return false;
    if (filterStatus === 'unlocked' && !a.isUnlocked) return false;
    if (filterStatus === 'locked' && a.isUnlocked) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-heading text-[#F3EFE6] flex items-center gap-2">
            <Trophy className="w-6 h-6 text-[#E8C27A]" />
            <span>Thành Tựu (Achievements)</span>
          </h1>
          <p className="text-caption sm:text-body font-body text-[#9AA0BD] mt-1">
            Chinh phục 17 mốc son học thuật trên hành trình phát triển
          </p>
        </div>

        {/* Global Progress Badge */}
        <div className="flex items-center gap-2.5 px-4 py-2 rounded-[10px] bg-[#161B33] border-2 border-[#E8C27A] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)]">
          <Award className="w-5 h-5 text-[#E8C27A]" />
          <div className="text-left">
            <div className="text-[12px] font-body font-bold uppercase text-[#9AA0BD]">Đã mở khóa</div>
            <div className="text-body font-bold font-num text-[#E8C27A]">
              {unlockedCount}/{achievements.length} ({Math.round((unlockedCount / achievements.length) * 100)}%)
            </div>
          </div>
        </div>
      </div>

      {/* Thanh chuyển mục (Tabs lớn): [Thành Tựu] | [Thưởng Cấp] */}
      <div className="achievement-tabs flex items-center gap-2 p-1.5 rounded-[8px] bg-[#0A0E1B] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] max-w-fit">
        <button
          type="button"
          aria-pressed={activeTab === 'achievements'}
          onClick={() => setActiveTab('achievements')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-[6px] border-2 font-heading font-bold text-caption sm:text-body transition-colors cursor-pointer ${
            activeTab === 'achievements'
              ? 'bg-[#E8C27A] text-[#070A15] border-[#070A15]'
              : 'border-transparent text-[#9AA0BD] hover:text-[#F3EFE6] hover:bg-[#1F2650]'
          }`}
        >
          <Trophy className={`w-4 h-4 ${activeTab === 'achievements' ? 'text-[#070A15]' : 'text-[#E8C27A]'}`} />
          <span>Thành Tựu</span>
          <span
            className={`px-2 py-0.5 rounded-[4px] border-2 text-[12px] font-num ${
              activeTab === 'achievements'
                ? 'bg-[#070A15] text-[#E8C27A] border-[#070A15]'
                : 'bg-[#161B33] text-[#E8C27A] border-[#070A15]'
            }`}
          >
            {unlockedCount}/{achievements.length}
          </span>
        </button>

        <button
          type="button"
          aria-pressed={activeTab === 'rewards'}
          onClick={() => setActiveTab('rewards')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-[6px] border-2 font-heading font-bold text-caption sm:text-body transition-colors cursor-pointer ${
            activeTab === 'rewards'
              ? 'bg-[#E8C27A] text-[#070A15] border-[#070A15]'
              : 'border-transparent text-[#9AA0BD] hover:text-[#F3EFE6] hover:bg-[#1F2650]'
          }`}
        >
          <Gift className={`w-4 h-4 ${activeTab === 'rewards' ? 'text-[#070A15]' : 'text-[#E8C27A]'}`} />
          <span>Thưởng Cấp</span>
          <span
            className={`px-2 py-0.5 rounded-[4px] border-2 text-[12px] font-num ${
              activeTab === 'rewards'
                ? 'bg-[#070A15] text-[#E8C27A] border-[#070A15]'
                : 'bg-[#161B33] text-[#E8C27A] border-[#070A15]'
            }`}
          >
            LV.{currentLevel}
          </span>
        </button>
      </div>

      {/* Nội dung theo Tab đang chọn */}
      {activeTab === 'achievements' ? (
        <>
          {/* Filter Row */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="achievement-status-filter flex items-center gap-1.5 p-1 rounded-[8px] bg-[#0A0E1B] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] text-caption font-body">
              <button
                type="button"
                aria-pressed={filterStatus === 'all'}
                onClick={() => setFilterStatus('all')}
                className={`px-3 py-1.5 rounded-[6px] border-2 font-bold transition-colors cursor-pointer ${
                  filterStatus === 'all'
                    ? 'bg-[#E8C27A] text-[#070A15] border-[#070A15]'
                    : 'border-transparent text-[#9AA0BD] hover:text-[#F3EFE6] hover:bg-[#1F2650]'
                }`}
              >
                Tất cả
              </button>
              <button
                type="button"
                aria-pressed={filterStatus === 'unlocked'}
                onClick={() => setFilterStatus('unlocked')}
                className={`px-3 py-1.5 rounded-[6px] border-2 font-bold transition-colors cursor-pointer ${
                  filterStatus === 'unlocked'
                    ? 'bg-[#E8C27A] text-[#070A15] border-[#070A15]'
                    : 'border-transparent text-[#9AA0BD] hover:text-[#F3EFE6] hover:bg-[#1F2650]'
                }`}
              >
                Đã mở (<span className="font-num">{unlockedCount}</span>)
              </button>
              <button
                type="button"
                aria-pressed={filterStatus === 'locked'}
                onClick={() => setFilterStatus('locked')}
                className={`px-3 py-1.5 rounded-[6px] border-2 font-bold transition-colors cursor-pointer ${
                  filterStatus === 'locked'
                    ? 'bg-[#E8C27A] text-[#070A15] border-[#070A15]'
                    : 'border-transparent text-[#9AA0BD] hover:text-[#F3EFE6] hover:bg-[#1F2650]'
                }`}
              >
                Chưa mở (<span className="font-num">{achievements.length - unlockedCount}</span>)
              </button>
            </div>

            {/* Category Filter */}
            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="h-[44px] px-3 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] text-caption font-body text-[#F3EFE6] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C] cursor-pointer ml-auto"
            >
              {categories.map(c => (
                <option key={c} value={c}>
                  {c === 'all' ? 'Tất cả lĩnh vực' : c}
                </option>
              ))}
            </select>
          </div>

          {/* Achievements Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAchievements.map(({ achievement: ach, currentProgress, maxProgress, isUnlocked }) => {
              const percent = Math.round((currentProgress / maxProgress) * 100);
              const catColor = CATEGORY_HEX[getCategorySlug(ach.category)];

              return (
                <Card
                  key={ach.id}
                  variant={isUnlocked ? 'gold' : 'surface'}
                  category={isUnlocked ? undefined : ach.category}
                  className={`p-5 flex flex-col justify-between space-y-4 ${
                    !isUnlocked ? 'opacity-90' : ''
                  }`}
                >
                  <div className="space-y-3">
                    {/* Badge SVG Icon & Category */}
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`w-12 h-12 rounded-[8px] flex items-center justify-center border-2 shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] ${
                          isUnlocked
                            ? 'bg-[#1F2650] border-[#E8C27A] text-[#E8C27A]'
                            : 'bg-[#0A0E1B] border-[#070A15] text-[#8E93AD]'
                        }`}
                      >
                        <Trophy className="w-6 h-6" />
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded-[4px] border-2 bg-[#1F2650] text-[12px] font-bold text-[#F3EFE6] uppercase tracking-wider ${
                          isAsciiDisplay(ach.category) ? 'font-display' : 'font-body'
                        }`}
                        style={{ borderColor: catColor }}
                      >
                        {ach.category}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h3
                        className={`font-bold font-heading text-base ${
                          isUnlocked ? 'text-[#E8C27A]' : 'text-[#F3EFE6]'
                        }`}
                      >
                        {ach.title}
                      </h3>
                      <p className="text-caption font-body text-[#9AA0BD] mt-1 leading-relaxed">
                        {ach.description}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar & Status */}
                  <div className="space-y-1.5 pt-3 border-t-2 border-[#070A15]">
                    <div className="flex items-center justify-between text-caption font-body">
                      <span className="text-[#9AA0BD]">
                        Tiến độ:{' '}
                        <strong className={`font-num ${isUnlocked ? 'text-[#E8C27A]' : 'text-[#F3EFE6]'}`}>
                          {currentProgress}/{maxProgress}
                        </strong>
                      </span>
                      <span
                        className={
                          isUnlocked
                            ? 'text-[#34D3A0] font-bold font-body'
                            : 'text-[#9AA0BD] font-num'
                        }
                      >
                        {isUnlocked ? 'HOÀN THÀNH' : `${percent}%`}
                      </span>
                    </div>

                    <div className="pixel-progress-track">
                      <div
                        className="pixel-progress-fill"
                        style={
                          {
                            '--bar-fill': isUnlocked ? '#E8C27A' : catColor,
                            width: `${percent}%`,
                          } as React.CSSProperties
                        }
                      />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      ) : (
        /* Mục Thưởng Cấp (Level Rewards) */
        <LevelRewardsSection currentLevel={currentLevel} />
      )}
    </div>
  );
};
