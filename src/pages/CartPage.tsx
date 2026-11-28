import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGame } from '../store/GameContext.js';
import { selectCartCalculations } from '../store/selectors.js';
import { formatVnd } from '../domain/cart.js';
import { Card } from '../components/ui/Card.js';
import { Button } from '../components/ui/Button.js';
import {
  ShoppingBag,
  Trash2,
  Tag,
  ArrowRight,
  Sparkles,
  AlertCircle,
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

export const CartPage: React.FC = () => {
  const { state, dispatch } = useGame();
  const navigate = useNavigate();
  const cartCalc = selectCartCalculations(state);

  const [couponInput, setCouponInput] = useState(state.appliedCoupon || '');

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch({ type: 'APPLY_COUPON', payload: { coupon: couponInput.trim() || null } });
  };

  const handleRemove = (id: string) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: { packageId: id } });
  };

  if (cartCalc.items.length === 0) {
    return (
      <div className="py-16 text-center space-y-4 max-w-md mx-auto">
        <div className="w-16 h-16 mx-auto rounded-[8px] bg-[#161B33] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] flex items-center justify-center text-[#9AA0BD]">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold font-heading text-[#F3EFE6]">
          Túi Đồ Của Bạn Đang Trống
        </h2>
        <p className="text-caption font-body text-[#9AA0BD] leading-relaxed">
          Hãy khám phá các gói nhiệm vụ theo mục tiêu để trang bị thêm lộ trình lên cấp kỹ năng!
        </p>
        <Link to="/packages">
          <Button variant="primary" size="sm">
            Khám Phá Quest Packages
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16 md:pb-0">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-heading text-[#F3EFE6] flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-[#E8C27A]" />
            <span>Giỏ Hàng Mở Khóa (Bản Demo)</span>
          </h1>
          <p className="text-caption sm:text-body font-body text-[#9AA0BD] mt-1">
            <span className="font-num text-[#F3EFE6]">{cartCalc.items.length}</span> gói nhiệm vụ đã chọn
          </p>
        </div>

        <Link to="/packages" className="text-caption font-body font-bold text-[#E8C27A] hover:underline whitespace-nowrap">
          Tiếp tục chọn gói
        </Link>
      </div>

      {/* Demo Disclaimer Alert */}
      <div className="p-3.5 rounded-[8px] bg-[#161B33] border-2 border-[#E8C27A] text-caption font-body text-[#F3EFE6] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 shrink-0 text-[#E8C27A] mt-0.5" />
        <span>
          <strong className="text-[#E8C27A]">Lưu ý:</strong> Đây là bản mở khóa mô phỏng DEMO. Không thu tiền thật, không cần tài khoản ngân hàng. Giá VNĐ hiển thị cho trải nghiệm giỏ hàng chân thực.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left: Items list */}
        <div className="lg:col-span-2 space-y-3">
          {cartCalc.items.map(item => (
            <Card key={item.id} variant="surface" className="p-4 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="font-bold text-body text-[#F3EFE6] font-heading">
                  {item.title}
                </div>
                {item.isCombo ? (
                  <span className="text-caption text-[#E8C27A] font-body font-semibold">
                    Combo giảm <span className="font-num">20%</span> (<span className="font-num">{item.packageCount}</span> gói)
                  </span>
                ) : (
                  <Link
                    to={`/packages/${item.id}`}
                    className="text-caption font-body font-semibold text-[#62B6F7] hover:underline"
                  >
                    Xem chi tiết gói
                  </Link>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="font-bold text-body text-[#E8C27A]">
                  {renderVnd(item.price)}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  className="w-9 h-9 flex items-center justify-center rounded-[6px] border-2 border-transparent text-[#9AA0BD] hover:text-[#FF8C6B] hover:border-[#FF8C6B] hover:bg-[#1F2650] transition-colors cursor-pointer"
                  aria-label={`Xóa ${item.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ))}

          {/* Coupon Input Form */}
          <Card variant="surface" className="p-4 space-y-2">
            <label className="text-caption font-bold font-body text-[#F3EFE6] flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#E8C27A]" />
              <span>Mã giảm giá (Gợi ý: LEVELUP10 hoặc FRESHMAN):</span>
            </label>
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={e => setCouponInput(e.target.value)}
                placeholder="Nhập mã giảm giá..."
                className="flex-1 h-[44px] px-3 rounded-[6px] bg-[#161B33] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] text-caption font-body text-[#F3EFE6] placeholder:text-[#9AA0BD] focus:outline-none focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C] uppercase"
              />
              <Button variant="secondary" size="sm" type="submit" className="whitespace-nowrap">
                Áp dụng
              </Button>
            </form>
            {cartCalc.couponMessage && (
              <p
                className={`text-caption font-body flex items-center gap-1 ${
                  cartCalc.isCouponValid ? 'text-[#34D3A0]' : 'text-[#FF8C6B]'
                }`}
              >
                {cartCalc.isCouponValid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                <span>{cartCalc.couponMessage}</span>
              </p>
            )}
          </Card>
        </div>

        {/* Right: Order Summary */}
        <div className="space-y-4">
          <Card variant="gold" className="p-5 space-y-4">
            <h3 className="font-bold font-heading text-base text-[#F3EFE6] pb-2 border-b-2 border-[#070A15]">
              Tổng Kết Giỏ Hàng
            </h3>

            <div className="space-y-2 text-caption font-body text-[#9AA0BD]">
              <div className="flex justify-between">
                <span>Số gói nhiệm vụ:</span>
                <strong className="text-[#F3EFE6] font-num">{cartCalc.items.length}</strong>
              </div>

              <div className="flex justify-between text-[#E8C27A]">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#E8C27A]" />
                  <span>Tổng XP tiềm năng:</span>
                </span>
                <strong className="font-num text-[#E8C27A]">+{cartCalc.potentialXp} XP</strong>
              </div>
              <p className="text-caption text-[#9AA0BD] italic">
                * Đây là XP tiềm năng bạn sẽ nhận được khi cày xong các nhiệm vụ, không phải XP cấp ngay lập tức.
              </p>

              <div className="pt-2 border-t-2 border-[#070A15] flex justify-between text-[#F3EFE6]">
                <span>Tạm tính:</span>
                <span>{renderVnd(cartCalc.subtotal)}</span>
              </div>

              {cartCalc.discount > 0 && (
                <div className="flex justify-between text-[#34D3A0]">
                  <span>Giảm giá ({state.appliedCoupon}):</span>
                  <span>-{renderVnd(cartCalc.discount)}</span>
                </div>
              )}

              <div className="pt-3 border-t-2 border-[#070A15] flex justify-between text-base font-bold text-[#F3EFE6]">
                <span>Tổng cộng Demo:</span>
                <span className="text-[#E8C27A] text-lg">
                  {renderVnd(cartCalc.total)}
                </span>
              </div>
            </div>

            <Link to="/checkout" className="block pt-2">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                icon={<ArrowRight className="w-4 h-4" />}
              >
                Tiến Hành Mở Khóa Demo
              </Button>
            </Link>
          </Card>
        </div>
      </div>

      {/* Mobile Sticky Bottom Summary Bar */}
      <div className="md:hidden fixed bottom-16 left-0 right-0 z-30 p-3 bg-[#0A0E1B] border-t-[3px] border-[#070A15] flex items-center justify-between gap-3 shadow-[0_-4px_0_0_rgba(0,0,0,0.35)]">
        <div>
          <div className="text-caption text-[#9AA0BD] font-body font-bold">Tổng cộng Demo</div>
          <div className="text-base font-black text-[#E8C27A]">
            {renderVnd(cartCalc.total)}
          </div>
        </div>
        <Link to="/checkout" className="flex-1 min-w-0">
          <Button variant="primary" size="sm" fullWidth>
            Mở Khóa Demo
          </Button>
        </Link>
      </div>
    </div>
  );
};
