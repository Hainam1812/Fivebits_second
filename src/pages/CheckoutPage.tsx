import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useGame } from '../store/GameContext.js';
import { selectCartCalculations } from '../store/selectors.js';
import { processCheckout } from '../domain/checkout.js';
import { formatVnd } from '../domain/cart.js';
import { Card } from '../components/ui/Card.js';
import { Button } from '../components/ui/Button.js';
import {
  CreditCard,
  Wallet,
  Building,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Lock,
} from 'lucide-react';

import { validateCharacterName, sanitizeCharacterInput } from '../domain/character.js';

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

export const CheckoutPage: React.FC = () => {
  const { state, dispatch, now } = useGame();
  const navigate = useNavigate();
  const cartCalc = selectCartCalculations(state);

  const [characterName, setCharacterName] = useState(state.profile.nickname || '');
  const [nameError, setNameError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'wallet' | 'bank'>('card');
  const [isProcessing, setIsProcessing] = useState(false);

  // If cart is empty, redirect safely inside useEffect
  useEffect(() => {
    if (cartCalc.items.length === 0) {
      navigate('/cart', { replace: true });
    }
  }, [cartCalc.items.length, navigate]);

  if (cartCalc.items.length === 0) {
    return null;
  }

  const handleConfirmOrder = () => {
    if (isProcessing) return;
    const val = validateCharacterName(characterName);
    if (!val.isValid) {
      setNameError(val.error || 'Tên thợ săn không được để trống.');
      return;
    }

    setNameError(null);
    setIsProcessing(true);

    setTimeout(() => {
      const result = processCheckout(state, paymentMethod, val.cleanName, now);

      dispatch({
        type: 'CONFIRM_CHECKOUT',
        payload: {
          order: result.order,
          newlyUnlockedPackageIds: result.newlyUnlockedPackageIds,
          nextUnlockedPackages: result.nextUnlockedPackages,
        },
      });

      navigate(`/order/${result.order.id}`);
    }, 1000);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Top Banner: Mandatory Demo Notice */}
      <div className="p-4 rounded-[8px] bg-[#161B33] border-2 border-[#E8C27A] text-caption sm:text-body font-body text-[#F3EFE6] flex items-start gap-3 shadow-[2px_3px_0_0_rgba(0,0,0,0.35)]">
        <AlertCircle className="w-5 h-5 text-[#E8C27A] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="block text-[#E8C27A] font-bold uppercase tracking-wider text-caption font-display">
            Demo checkout — no real payment will be collected.
          </strong>
          <p className="text-caption text-[#F3EFE6]/90 leading-relaxed">
            Đây là giao diện thanh toán mô phỏng DEMO. Ứng dụng không thu tiền, không yêu cầu thẻ tín dụng, OTP hay bất kỳ thông tin tài chính nhạy cảm nào. Bấm xác nhận để mở khóa ngay các gói nhiệm vụ!
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2 Cols: Form & Mock Payment Selection */}
        <div className="lg:col-span-2 space-y-4">
          {/* Character Name Input */}
          <Card variant="surface" className="p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-bold font-heading text-base text-[#F3EFE6]">
                1. Tên Thợ Săn Nhận Gói (Bắt buộc)
              </h3>
              <span className="text-caption text-[#9AA0BD] font-num shrink-0 whitespace-nowrap">
                {characterName.trim().length}/20
              </span>
            </div>
            <input
              type="text"
              value={characterName}
              onChange={e => {
                setCharacterName(sanitizeCharacterInput(e.target.value));
                if (nameError) setNameError(null);
              }}
              onBlur={() => setCharacterName(prev => prev.trim())}
              placeholder="Nhập tên thợ săn (2 - 20 ký tự)..."
              maxLength={20}
              className={`w-full h-[44px] px-3.5 rounded-[6px] bg-[#161B33] border-2 shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] text-caption sm:text-body font-body text-[#F3EFE6] placeholder:text-[#9AA0BD] focus:outline-none transition-colors ${
                nameError
                  ? 'border-[#FF8C6B] focus:border-[#FF8C6B]'
                  : 'border-[#070A15] focus:border-[#E8C27A] focus:shadow-[0_0_0_2px_#8F6F2C]'
              }`}
            />
            {nameError ? (
              <p className="text-caption text-[#FF8C6B] font-body font-medium">⚠️ {nameError}</p>
            ) : (
              <p className="text-caption text-[#9AA0BD] font-body">
                * Tên không được để trống, khoảng trắng dư ở đầu & cuối sẽ tự động bị bỏ.
              </p>
            )}
          </Card>

          {/* Simulated Payment Methods */}
          <Card variant="surface" className="p-5 space-y-3">
            <h3 className="font-bold font-heading text-base text-[#F3EFE6]">
              2. Chọn Phương Thức Mô Phỏng
            </h3>

            <div className="space-y-2.5">
              {[
                {
                  id: 'card',
                  title: 'Test Card (Thẻ Kiểm Thử Ảo)',
                  desc: 'Mô phỏng thẻ thanh toán nội bộ thử nghiệm (không cần nhập số thẻ).',
                  icon: CreditCard,
                },
                {
                  id: 'wallet',
                  title: 'Demo Wallet (Ví Điện Tử Ảo)',
                  desc: 'Mô phỏng số dư ví coin trong ứng dụng.',
                  icon: Wallet,
                },
                {
                  id: 'bank',
                  title: 'Demo Bank Transfer (Chuyển Khoản Tham Chiếu Ảo)',
                  desc: 'Chỉ hiển thị mã tham chiếu mẫu để đối soát giả định, không có tài khoản ngân hàng thật.',
                  icon: Building,
                },
              ].map(method => {
                const Icon = method.icon;
                const isSelected = paymentMethod === method.id;

                return (
                  <label
                    key={method.id}
                    className={`p-3.5 rounded-[8px] border-2 flex items-start gap-3 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#1F2650] border-[#E8C27A] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)]'
                        : 'bg-[#0A0E1B] border-[#070A15] hover:border-[#9AA0BD]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={isSelected}
                      onChange={() => setPaymentMethod(method.id as any)}
                      className="mt-1 accent-[#E8C27A]"
                    />
                    <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${isSelected ? 'text-[#E8C27A]' : 'text-[#9AA0BD]'}`} />
                    <div className="flex-1 text-caption font-body">
                      <div className="font-bold text-[#F3EFE6]">{method.title}</div>
                      <div className="text-[#9AA0BD] text-caption mt-0.5">{method.desc}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right 1 Col: Order Summary & Confirm */}
        <div className="space-y-4">
          <Card variant="gold" className="p-5 space-y-4">
            <h3 className="font-bold font-heading text-base text-[#F3EFE6] pb-2 border-b-2 border-[#070A15]">
              Đơn Hàng Demo
            </h3>

            <div className="space-y-2 text-caption font-body text-[#9AA0BD]">
              {cartCalc.items.map(i => (
                <div key={i.id} className="flex flex-wrap gap-2 justify-between">
                  <span className="min-w-0 break-normal pr-2 text-[#F3EFE6]">{i.title}</span>
                  <span className="text-[#E8C27A] shrink-0">{renderVnd(i.price)}</span>
                </div>
              ))}

              <div className="pt-2 border-t-2 border-[#070A15] flex flex-wrap gap-2 justify-between text-[#F3EFE6]">
                <span>Tạm tính:</span>
                <span>{renderVnd(cartCalc.subtotal)}</span>
              </div>

              {cartCalc.discount > 0 && (
                <div className="flex flex-wrap gap-2 justify-between text-[#34D3A0]">
                  <span>Giảm giá:</span>
                  <span>-{renderVnd(cartCalc.discount)}</span>
                </div>
              )}

              <div className="pt-3 border-t-2 border-[#070A15] flex flex-wrap gap-2 justify-between text-base font-bold text-[#F3EFE6]">
                <span>Tổng cộng:</span>
                <span className="text-[#E8C27A] text-lg">
                  {renderVnd(cartCalc.total)}
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isProcessing}
                onClick={handleConfirmOrder}
              >
                {isProcessing ? 'Đang Mở Khóa...' : 'Xác Nhận Mở Khóa Demo'}
              </Button>

              <Link to="/cart" className="block text-center">
                <Button variant="ghost" size="sm" fullWidth icon={<ArrowLeft className="w-3.5 h-3.5" />}>
                  Quay lại giỏ hàng
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
