import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useParams, Link } from 'react-router-dom';
import { useGame } from '../store/GameContext.js';
import {
  getPackageById,
  getTotalPotentialXpForPackage,
  getPackageImageUrl,
  getReviewAvatarUrl,
} from '../data/questPackages.js';
import { formatVnd } from '../domain/cart.js';
import { getCategorySlug, CATEGORY_HEX, isAsciiDisplay } from '../domain/themeColors.js';
import { Card } from '../components/ui/Card.js';
import { Button } from '../components/ui/Button.js';
import { DifficultyBadge } from '../components/ui/Badge.js';

function renderVnd(amount: number) {
  const formatted = formatVnd(amount);
  const idx = formatted.lastIndexOf(' ');
  const numPart = idx >= 0 ? formatted.slice(0, idx) : formatted;
  const symPart = idx >= 0 ? formatted.slice(idx + 1) : '';
  return (
    <>
      <span className="font-num">{numPart}</span>
      {symPart && <span className="font-body font-extrabold ml-1">{symPart}</span>}
    </>
  );
}
import {
  Layers,
  ShoppingBag,
  CheckCircle2,
  Star,
  StarHalf,
  Users,
  Target,
  ArrowLeft,
  Sparkles,
  X,
} from 'lucide-react';

export const PackageDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { state, dispatch } = useGame();
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});
  const [lightboxAvatar, setLightboxAvatar] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    setLightboxAvatar(null);
  }, [id]);

  useEffect(() => {
    if (!lightboxAvatar) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxAvatar(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxAvatar]);

  const pkg = id ? getPackageById(id) : undefined;

  if (!pkg) {
    return (
      <div className="py-16 text-center space-y-4 max-w-md mx-auto">
        <div className="w-16 h-16 mx-auto rounded-[8px] bg-[#1F2650] border-2 border-[#FF8C6B] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] flex items-center justify-center text-[#FF8C6B]">
          <Layers className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold font-heading text-[#F3EFE6]">
          Không Tìm Thấy Gói Nhiệm Vụ
        </h2>
        <p className="text-caption text-[#9AA0BD] font-body">
          Đường dẫn không tồn tại hoặc gói nhiệm vụ đã bị xóa khỏi catalog.
        </p>
        <Link to="/packages">
          <Button variant="primary" size="sm">
            Quay Lại Danh Mục Gói
          </Button>
        </Link>
      </div>
    );
  }

  const isOwned = state.unlockedPackages.includes(pkg.id);
  const isInCart = state.cart.includes(pkg.id);
  const totalPotentialXp = getTotalPotentialXpForPackage(pkg);
  const catColor = CATEGORY_HEX[getCategorySlug(pkg.category)];

  const handleAddToCart = () => {
    dispatch({ type: 'ADD_TO_CART', payload: { packageId: pkg.id } });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back button */}
      <Link
        to="/packages"
        className="inline-flex items-center gap-1.5 text-caption font-semibold font-body text-[#9AA0BD] hover:text-[#E8C27A] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Quay lại danh mục Quest Packages</span>
      </Link>

      {/* Hero Overview Card */}
      <Card
        variant={isOwned ? 'gold' : 'surface'}
        category={pkg.category}
        className="p-6 sm:p-8 relative"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="px-2 py-0.5 rounded-[4px] border-2 bg-[#1F2650] text-[12px] font-bold text-[#F3EFE6] uppercase font-display tracking-wider"
                style={{ borderColor: catColor }}
              >
                {pkg.category}
              </span>
              <span className="px-2.5 py-0.5 rounded-[4px] bg-[#1F2650] border-2 border-[#070A15] text-[#F3EFE6] text-[12px] font-bold font-body">
                {pkg.difficultyLevel}
              </span>
              {isOwned && (
                <span className="px-2.5 py-0.5 rounded-[4px] bg-[#070A15] border-2 border-[#34D3A0] text-[#34D3A0] text-[12px] font-bold font-body">
                  ĐÃ MỞ KHÓA
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {pkg.image && (
                <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-[8px] bg-[#1F2650] border-2 border-[#070A15] p-1.5 shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] flex items-center justify-center">
                  <img
                    src={getPackageImageUrl(pkg)}
                    alt={pkg.title}
                    className="w-full h-full object-contain pixelated"
                  />
                </div>
              )}
              <div className="space-y-1">
                <h1
                  className={`text-2xl sm:text-4xl font-black text-[#F3EFE6] ${
                    isAsciiDisplay(pkg.title) ? 'font-display tracking-wide' : 'font-heading'
                  }`}
                >
                  {pkg.title}
                </h1>
                <p className="text-body text-[#F3EFE6]/90 font-body leading-relaxed max-w-2xl">
                  {pkg.fullDescription}
                </p>
              </div>
            </div>

            <div className="package-summary flex flex-wrap items-center gap-x-4 gap-y-2 text-caption font-body text-[#9AA0BD] pt-2">
              <span>
                <span className="font-num text-[#F3EFE6]">{pkg.tasks.length}</span> Nhiệm vụ
              </span>
              <span>•</span>
              <span className="text-[#E8C27A] font-bold">
                <span className="font-num">+{totalPotentialXp} XP</span> Tiềm năng
              </span>
              <span>•</span>
              <span className="text-[#2DD4E6] font-semibold">
                Thưởng Boss: <span className="font-num">+{pkg.clearBonusXp} XP</span>
              </span>
            </div>
          </div>

          {/* Action Price Box */}
          <div className="p-5 rounded-[10px] bg-[#0A0E1B] border-[3px] border-[#E8C27A] shrink-0 w-full md:w-auto text-center space-y-3 shadow-[4px_6px_0_0_rgba(0,0,0,0.35)]">
            <div>
              <div className="text-[12px] text-[#9AA0BD] uppercase font-body font-bold tracking-wider">Giá Mở Khóa Demo</div>
              <div className="text-2xl font-black text-[#E8C27A] mt-1">
                {renderVnd(pkg.price)}
              </div>
            </div>

            {isOwned ? (
              <Link to={`/play/quests?tab=packages&pkg=${encodeURIComponent(pkg.id)}`} className="block">
                <Button variant="primary" fullWidth className="whitespace-nowrap">
                  Tiếp Tục Cày Gói
                </Button>
              </Link>
            ) : isInCart ? (
              <Link to="/cart" className="block">
                <Button variant="secondary" fullWidth className="whitespace-nowrap" icon={<ShoppingBag className="w-4 h-4" />}>
                  Đã Có Trong Giỏ
                </Button>
              </Link>
            ) : (
              <Button
                variant="primary"
                fullWidth
                className="whitespace-nowrap"
                icon={<ShoppingBag className="w-4 h-4" />}
                onClick={handleAddToCart}
              >
                Mở Khóa Gói Demo
              </Button>
            )}

            <div className="text-caption text-[#9AA0BD] font-body max-w-[200px] mx-auto">
              Nhiệm vụ đầu tiên luôn được thử MIỄN PHÍ!
            </div>
          </div>
        </div>
      </Card>

      {/* Audience & Learning Outcomes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card variant="surface" className="p-5 space-y-3">
          <h3 className="font-bold font-heading text-base text-[#F3EFE6] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#E8C27A]" />
            <span>Gói Này Dành Cho Ai?</span>
          </h3>
          <p className="text-caption sm:text-body font-body text-[#F3EFE6]/90 leading-relaxed bg-[#0A0E1B] p-3.5 rounded-[8px] border-2 border-[#070A15]">
            {pkg.audience}
          </p>
        </Card>

        <Card variant="surface" className="p-5 space-y-3">
          <h3 className="font-bold font-heading text-base text-[#F3EFE6] flex items-center gap-2">
            <Target className="w-4 h-4 text-[#2DD4E6]" />
            <span>Bạn Sẽ Đạt Được Gì?</span>
          </h3>
          <ul className="space-y-2 text-caption sm:text-body font-body text-[#F3EFE6]/90">
            {pkg.learningOutcomes.map((outcome, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2DD4E6] shrink-0 mt-0.5" />
                <span>{outcome}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Questline Tasks Breakdown */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold font-heading text-[#F3EFE6] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#E8C27A]" />
            <span>Lộ Trình Các Nhiệm Vụ Trong Gói</span>
          </h2>
          <span className="text-caption text-[#9AA0BD] font-body">
            <span className="font-num text-[#F3EFE6]">{pkg.tasks.length}</span> chặng thử thách
          </span>
        </div>

        <div className="space-y-3">
          {pkg.tasks.map((task, idx) => {
            const isTrial = idx === 0;
            return (
              <div
                key={task.id}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  task.isBoss
                    ? 'bg-[#161B33] border-[3px] border-[#E8C27A] rounded-[10px] shadow-[4px_6px_0_0_rgba(0,0,0,0.35)]'
                    : 'bg-[#161B33] border-2 border-[#070A15] rounded-[8px] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-caption font-bold text-[#9AA0BD] font-num">
                      #{idx + 1}
                    </span>
                    <span className="font-bold font-heading text-body text-[#F3EFE6]">
                      {task.title}
                    </span>
                    <DifficultyBadge difficulty={task.difficulty} />
                    {isTrial && (
                      <span className="px-2 py-0.5 rounded-[4px] bg-[#070A15] text-[#34D3A0] border-2 border-[#34D3A0] text-[12px] font-bold font-body">
                        THỬ MIỄN PHÍ
                      </span>
                    )}
                    {task.isBoss && (
                      <span className="px-2 py-0.5 rounded-[4px] bg-[#070A15] text-[#E8C27A] border-2 border-[#E8C27A] text-[12px] font-bold font-display">
                        BOSS DUNGEON
                      </span>
                    )}
                  </div>
                  <p className="text-caption text-[#9AA0BD] font-body leading-relaxed">
                    {task.description}
                  </p>
                  <p className="text-caption text-[#E8C27A] font-body font-medium">
                    Điều kiện: {task.condition}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="inline-block px-2 py-0.5 rounded-[4px] bg-[#070A15] border-2 border-[#070A15] text-caption font-bold font-num text-[#E8C27A]">
                    +{task.xp} XP
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Student Reviews */}
      <div className="space-y-4 pt-4 border-t-2 border-[#070A15]">
        <h2 className="text-lg font-bold font-heading text-[#F3EFE6] flex items-center gap-2">
          <Star className="w-5 h-5 text-[#E8C27A] fill-[#E8C27A]" />
          <span>Cảm Nhận Từ Sinh Viên</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pkg.reviews.map((rev, idx) => {
            const avatarKey = `${pkg.id}-${idx}`;
            const avatarUrl = getReviewAvatarUrl(rev.avatar);
            const hasAvatarImage = Boolean(avatarUrl) && !failedAvatars[avatarKey];
            const initial = rev.author.trim().charAt(0).toUpperCase() || '?';
            return (
              <Card
                key={idx}
                variant="surface"
                category={pkg.category}
                className="p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {hasAvatarImage ? (
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxAvatar({
                            src: avatarUrl,
                            alt: `Ảnh đại diện của ${rev.author}`,
                          })
                        }
                        aria-label={`Phóng to ảnh đại diện của ${rev.author}`}
                        className="inline-flex items-center justify-center -m-1 p-1 rounded-full shrink-0 cursor-zoom-in focus-visible:outline-3 focus-visible:outline-[#62B6F7] focus-visible:outline-offset-2"
                      >
                        <span className="w-9 h-9 rounded-full overflow-hidden border-2 border-[#070A15] bg-[#1F2650] flex items-center justify-center">
                          <img
                            src={avatarUrl}
                            alt={`Ảnh đại diện của ${rev.author}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                            onError={() =>
                              setFailedAvatars(prev => ({ ...prev, [avatarKey]: true }))
                            }
                          />
                        </span>
                      </button>
                    ) : (
                      <div
                        aria-hidden="true"
                        className="w-9 h-9 rounded-full shrink-0 border-2 border-[#070A15] bg-[#1F2650] text-[#F3EFE6] font-bold text-caption flex items-center justify-center select-none"
                      >
                        {initial}
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="font-bold font-heading text-caption sm:text-body text-[#F3EFE6] leading-tight truncate">
                        {rev.author}
                      </div>
                      <div className="text-[12px] text-[#9AA0BD] font-body leading-snug">
                        {rev.role}
                      </div>
                    </div>
                  </div>

                  <div
                    className="flex text-[#E8C27A] items-center gap-0.5 shrink-0"
                    aria-label={`${rev.rating} trên 5 sao`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => {
                      const diff = rev.rating - i;
                      if (diff >= 1) {
                        return <Star key={i} className="w-3.5 h-3.5 fill-[#E8C27A] text-[#E8C27A]" />;
                      }
                      if (diff >= 0.5) {
                        return (
                          <span key={i} className="relative inline-flex w-3.5 h-3.5">
                            <Star className="w-3.5 h-3.5 text-[#9AA0BD]/40" />
                            <StarHalf className="w-3.5 h-3.5 fill-[#E8C27A] text-[#E8C27A] absolute inset-0" />
                          </span>
                        );
                      }
                      return <Star key={i} className="w-3.5 h-3.5 text-[#9AA0BD]/40" />;
                    })}
                  </div>
                </div>

                <p className="text-caption sm:text-body font-body text-[#F3EFE6]/90 italic leading-relaxed">
                  "{rev.comment}"
                </p>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Avatar Lightbox Overlay */}
      {lightboxAvatar &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxAvatar.alt}
            onClick={() => setLightboxAvatar(null)}
            className="fixed inset-0 z-[2147483645] bg-[#070A15]/90 flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                setLightboxAvatar(null);
              }}
              aria-label="Đóng ảnh đại diện"
              className="fixed top-[max(16px,env(safe-area-inset-top))] right-4 z-10 w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] bg-[#161B33] hover:bg-[#1F2650] border-2 border-[#E8C27A] text-[#F3EFE6] flex items-center justify-center shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] cursor-pointer touch-manipulation"
            >
              <X className="w-6 h-6" />
            </button>

            <img
              src={lightboxAvatar.src}
              alt={lightboxAvatar.alt}
              referrerPolicy="no-referrer"
              onClick={e => e.stopPropagation()}
              className="max-w-[90vw] max-h-[85dvh] w-auto h-auto object-contain rounded-[10px] shadow-[4px_6px_0_0_rgba(0,0,0,0.35)] border-[3px] border-[#E8C27A] select-none"
            />
          </div>,
          document.body
        )}
    </div>
  );
};
