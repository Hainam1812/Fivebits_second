import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGame } from '../store/GameContext.js';
import { Card } from '../components/ui/Card.js';
import { Button } from '../components/ui/Button.js';
import { formatVnd } from '../domain/cart.js';
import { CheckCircle2, Sparkles, ArrowRight, Layers, Home } from 'lucide-react';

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

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { state } = useGame();

  const order = state.orders.find(o => o.id === id);

  if (!order) {
    return (
      <div className="py-16 text-center space-y-4 max-w-md mx-auto">
        <h2 className="text-xl font-bold font-heading text-[#F3EFE6]">
          Không Tìm Thấy Đơn Hàng
        </h2>
        <p className="text-caption font-body text-[#9AA0BD]">
          Mã đơn hàng không tồn tại trong lịch sử lưu trữ cục bộ.
        </p>
        <Link to="/play">
          <Button variant="primary" size="sm">
            Về Trang Tổng Quan
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto text-center py-6">
      {/* Victory Celebration Graphic */}
      <div className="relative inline-block">
        <div className="w-20 h-20 mx-auto rounded-[10px] bg-[#1F2650] border-[3px] border-[#34D3A0] shadow-[4px_6px_0_0_rgba(0,0,0,0.35)] flex items-center justify-center">
          <CheckCircle2 className="w-10 h-10 text-[#34D3A0]" />
        </div>
      </div>

      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] bg-[#070A15] border-2 border-[#34D3A0] text-[#34D3A0] text-[12px] font-body font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Xác Nhận Thành Công</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black font-display text-[#E8C27A] tracking-wide uppercase">
          QUEST PACKAGES UNLOCKED!
        </h1>
        <p className="text-caption sm:text-body font-body text-[#9AA0BD] max-w-md mx-auto leading-relaxed">
          Chúc mừng thợ săn <strong className="text-[#F3EFE6]">{order.characterName}</strong>! Các gói nhiệm vụ mới đã được mở khóa hoàn tất và sẵn sàng để bạn cày lấy XP.
        </p>
      </div>

      {/* Order Receipt Details */}
      <Card variant="gold" className="p-6 text-left space-y-4 max-w-md mx-auto">
        <div className="flex items-center justify-between pb-3 border-b-2 border-[#070A15]">
          <div>
            <div className="text-[12px] text-[#9AA0BD] uppercase font-body font-bold">Mã Đơn Hàng Demo</div>
            <div className="text-body font-bold text-[#F3EFE6] font-num mt-0.5">{order.id}</div>
          </div>
          <div className="text-right">
            <div className="text-[12px] text-[#9AA0BD] font-body font-bold">Thời Gian</div>
            <div className="text-caption font-body text-[#F3EFE6]">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-[12px] font-bold font-body uppercase text-[#9AA0BD]">Các gói đã mở khóa:</div>
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between text-caption font-body py-1">
              <span className="text-[#F3EFE6]">{item.title}</span>
              <span className="text-[#E8C27A]">{renderVnd(item.price)}</span>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t-2 border-[#070A15] space-y-1.5 text-caption font-body text-[#9AA0BD]">
          {order.discount > 0 && (
            <div className="flex justify-between text-[#34D3A0]">
              <span>Giảm giá ({order.couponCode}):</span>
              <span>-{renderVnd(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-body font-bold text-[#F3EFE6] pt-2 border-t-2 border-[#070A15]">
            <span>Tổng cộng Demo:</span>
            <span className="text-[#E8C27A] text-base">{renderVnd(order.total)}</span>
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Link to="/play/quests" className="w-full sm:w-auto">
          <Button variant="primary" size="lg" fullWidth className="whitespace-nowrap" icon={<ArrowRight className="w-5 h-5" />}>
            Bắt Đầu Cày Nhiệm Vụ Ngay
          </Button>
        </Link>
        <Link to="/play" className="w-full sm:w-auto">
          <Button variant="secondary" size="lg" fullWidth className="whitespace-nowrap" icon={<Home className="w-4 h-4" />}>
            Về Trang Tổng Quan
          </Button>
        </Link>
      </div>
    </div>
  );
};
