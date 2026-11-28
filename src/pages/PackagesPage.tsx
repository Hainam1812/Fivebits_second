import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGame } from '../store/GameContext.js';
import { QUEST_PACKAGES, FULL_PARTY_COMBO_ID, getPackageImageUrl } from '../data/questPackages.js';
import { calculateComboPrice, formatVnd } from '../domain/cart.js';
import { getCategorySlug, CATEGORY_HEX, isAsciiDisplay } from '../domain/themeColors.js';
import { Card } from '../components/ui/Card.js';
import { Button } from '../components/ui/Button.js';
import {
  Layers,
  Search,
  Sparkles,
  ShoppingBag,
  CheckCircle2,
} from 'lucide-react';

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

export const PackagesPage: React.FC = () => {
  const { state, dispatch } = useGame();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'name' | 'xp'>('price_asc');

  const { price: comboPrice, canBuy: canBuyCombo } = calculateComboPrice(state.unlockedPackages);

  const categories = [
    'all',
    'Code & Technology',
    'Health & Habits',
    'Learning & Knowledge',
    'University & AI',
    'Lifestyle & Balance',
    'Personal Growth',
    'Productivity & Planning',
  ];

  const filteredPackages = QUEST_PACKAGES.filter(pkg => {
    const isOwned = state.unlockedPackages.includes(pkg.id);
    if (filterStatus === 'unlocked' && !isOwned) return false;
    if (filterStatus === 'locked' && isOwned) return false;

    if (filterCategory !== 'all' && pkg.category.toLowerCase() !== filterCategory.toLowerCase()) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        pkg.title.toLowerCase().includes(q) ||
        pkg.shortDescription.toLowerCase().includes(q) ||
        pkg.category.toLowerCase().includes(q)
      );
    }

    return true;
  }).sort((a, b) => {
    if (sortBy === 'price_asc') return a.price - b.price;
    if (sortBy === 'price_desc') return b.price - a.price;
    if (sortBy === 'name') return a.title.localeCompare(b.title);
    if (sortBy === 'xp') {
      const xpA = a.tasks.reduce((s, t) => s + t.xp, 0) + a.clearBonusXp;
      const xpB = b.tasks.reduce((s, t) => s + t.xp, 0) + b.clearBonusXp;
      return xpB - xpA;
    }
    return 0;
  });

  const handleAddToCart = (pkgId: string) => {
    dispatch({ type: 'ADD_TO_CART', payload: { packageId: pkgId } });
  };

  const isComboInCart = state.cart.includes(FULL_PARTY_COMBO_ID);

  return (
    <div className="packages-page space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-[#F3EFE6] flex items-center gap-2 tracking-wide">
            <Layers className="w-6 h-6 text-[#E8C27A]" />
            <span>Quest Packages</span>
          </h1>
          <p className="text-caption sm:text-body text-[#9AA0BD] font-body mt-1">
            Chuỗi nhiệm vụ theo mục tiêu thực chiến. Nhiệm vụ đầu tiên luôn được thử MIỄN PHÍ!
          </p>
        </div>

        <Link to="/cart" className="shrink-0">
          <Button
            variant="secondary"
            className="whitespace-nowrap"
            icon={<ShoppingBag className="w-4 h-4 text-[#E8C27A]" />}
          >
            Xem Giỏ Hàng ({state.cart.length})
          </Button>
        </Link>
      </div>

      {/* Full Party Combo Promo Card */}
      {canBuyCombo ? (
        <Card variant="gold" className="p-5 sm:p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[4px] bg-[#070A15] border-2 border-[#8F6F2C] text-[#E8C27A] text-[12px] font-bold font-body tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                <span>ƯU ĐÃI COMBO TIẾT KIỆM 20%</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black font-heading text-[#F3EFE6]">
                Combo "Full Party" (Toàn Bộ Gói Chưa Sở Hữu)
              </h2>
              <p className="text-caption sm:text-body text-[#F3EFE6]/85 font-body max-w-xl leading-relaxed">
                Mở khóa tất cả các gói còn lại chỉ trong 1 lần xác nhận demo với mức giá ưu đãi giảm 20%!
              </p>
            </div>

            <div className="package-offer-actions flex flex-col items-stretch gap-3 w-full md:w-auto md:max-w-xs">
              <div className="text-left md:text-right">
                <div className="text-2xl font-black text-[#E8C27A]">
                  {renderVnd(comboPrice)}
                </div>
                <div className="text-caption text-[#9AA0BD] font-body font-bold uppercase">
                  Đã giảm 20% (Làm tròn nghìn đồng)
                </div>
              </div>

              {isComboInCart ? (
                <div className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[6px] bg-[#1F2650] border-2 border-[#8F6F2C] text-[#F3EFE6] text-caption font-bold font-body">
                  <CheckCircle2 className="w-4 h-4 text-[#34D3A0]" />
                  <span>Đã có trong giỏ</span>
                </div>
              ) : (
                <Button
                  variant="gold"
                  className="whitespace-nowrap"
                  icon={<ShoppingBag className="w-4 h-4" />}
                  onClick={() => handleAddToCart(FULL_PARTY_COMBO_ID)}
                >
                  Thêm Combo Vào Giỏ
                </Button>
              )}
            </div>
          </div>
        </Card>
      ) : (
        <div className="p-3 bg-[#161B33] border-2 border-[#070A15] rounded-[8px] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] text-caption text-[#9AA0BD] font-body text-center">
          💡 Bạn chỉ còn dưới 3 gói chưa sở hữu: <strong className="text-[#F3EFE6]">Mua lẻ sẽ hợp lý hơn</strong> so với gói Combo!
        </div>
      )}

      {/* Search and Filters */}
      <div className="package-filters grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#9AA0BD] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm theo tên gói, mô tả..."
            className="w-full h-[44px] pl-10 pr-4 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C] text-caption sm:text-body font-body text-[#F3EFE6] placeholder:text-[#9AA0BD] focus:outline-none"
          />
        </div>

        <select
          value={filterCategory}
          onChange={e => setFilterCategory(e.target.value)}
          className="h-[44px] px-3 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] text-caption font-body text-[#F3EFE6] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C] cursor-pointer"
        >
          {categories.map(c => (
            <option key={c} value={c}>
              {c === 'all' ? 'Tất cả lĩnh vực' : c}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as any)}
          className="h-[44px] px-3 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] text-caption font-body text-[#F3EFE6] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C] cursor-pointer"
        >
          <option value="price_asc">Giá: Thấp đến Cao</option>
          <option value="price_desc">Giá: Cao đến Thấp</option>
          <option value="name">Tên A-Z</option>
          <option value="xp">Tổng XP nhiều nhất</option>
        </select>
      </div>

      {/* Packages Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
        {filteredPackages.map(pkg => {
          const isOwned = state.unlockedPackages.includes(pkg.id);
          const isInCart = state.cart.includes(pkg.id) || isComboInCart;
          const totalPotentialXp = pkg.tasks.reduce((s, t) => s + t.xp, 0) + pkg.clearBonusXp;
          const catColor = CATEGORY_HEX[getCategorySlug(pkg.category)];

          return (
            <Card
              key={pkg.id}
              variant={isOwned ? 'gold' : 'surface'}
              category={pkg.category}
              className="p-5 flex flex-col justify-between space-y-4 transition-transform duration-150 hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                {/* Meta */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <span
                    className="px-2 py-0.5 rounded-[4px] border-2 bg-[#1F2650] text-[12px] font-bold uppercase font-display tracking-wider text-[#F3EFE6]"
                    style={{ borderColor: catColor }}
                  >
                    {pkg.category}
                  </span>
                  <span className="text-body font-black text-[#E8C27A]">
                    {renderVnd(pkg.price)}
                  </span>
                </div>

                {/* Ảnh đại diện cho gói - Căn giữa, phía dưới đề mục và giá tiền, kích cỡ đồng nhất */}
                {pkg.image && (
                  <div className="flex justify-center py-1">
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-[8px] bg-[#1F2650] border-2 border-[#070A15] p-1.5 flex items-center justify-center shadow-[2px_3px_0_0_rgba(0,0,0,0.35)]">
                      <img
                        src={getPackageImageUrl(pkg)}
                        alt={pkg.title}
                        className="w-full h-full object-contain pixelated"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <h3
                    className={`font-black text-lg text-[#F3EFE6] flex items-center gap-1.5 ${
                      isAsciiDisplay(pkg.title) ? 'font-display tracking-wide' : 'font-heading'
                    }`}
                  >
                    <span>{pkg.title}</span>
                    {isOwned && <CheckCircle2 className="w-4 h-4 text-[#34D3A0] shrink-0" />}
                  </h3>
                  <p className="text-caption text-[#9AA0BD] font-body mt-1 break-normal leading-relaxed">
                    {pkg.shortDescription}
                  </p>
                </div>

                <div className="flex items-center justify-between text-caption text-[#9AA0BD] font-body pt-2 border-t-2 border-[#070A15]">
                  <span>
                    <span className="font-num text-[#F3EFE6]">{pkg.tasks.length}</span> nhiệm vụ
                  </span>
                  <span className="text-[#E8C27A]">
                    <span className="font-num">+{totalPotentialXp} XP</span> tiềm năng
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 items-stretch gap-2 pt-3 border-t-2 border-[#070A15]">
                <Link to={`/packages/${pkg.id}`} className="flex-1">
                  <Button variant="secondary" size="sm" fullWidth className="whitespace-nowrap">
                    Xem Chi Tiết
                  </Button>
                </Link>

                {isOwned ? (
                  <Link to={`/play/quests?tab=packages&pkg=${encodeURIComponent(pkg.id)}`} className="flex-1">
                    <Button variant="primary" size="sm" fullWidth className="whitespace-nowrap">
                      Tiếp Tục
                    </Button>
                  </Link>
                ) : isInCart ? (
                  <Button variant="secondary" size="sm" fullWidth disabled className="whitespace-nowrap">
                    Đã Trong Giỏ
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    fullWidth
                    className="whitespace-nowrap"
                    onClick={() => handleAddToCart(pkg.id)}
                  >
                    Thêm Vào Giỏ
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
