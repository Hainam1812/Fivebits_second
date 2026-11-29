import React, { useEffect, useRef } from 'react';
import './LandingPage.css';
import { Link } from 'react-router-dom';
import { BRAND } from '../config/brand.js';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';
import { HomeCarousel } from '../components/home/HomeCarousel.js';
import { DAILY_QUESTS } from '../data/dailyQuests.js';
import { QUEST_PACKAGES } from '../data/questPackages.js';
import charactersData from '../data/characters.json' with { type: 'json' };
import { getCategorySlug, isAsciiDisplay } from '../domain/themeColors.js';
import {
  Sparkles,
  ArrowRight,
  Shield,
  Zap,
  Target,
  Layers,
  ChevronRight,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const pageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sections = pageRef.current?.querySelectorAll<HTMLElement>('.welcome-section');
    if (!sections || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } });
    }, {threshold:.08});
    sections.forEach(section => { section.classList.add('reveal-ready'); observer.observe(section); });
    return () => observer.disconnect();
  }, []);
  const characters = Array.isArray(charactersData) ? charactersData.slice(0, 4) : [];
  const baseUrl = import.meta.env.BASE_URL.replace(/\/$/, '');

  return (
    <div ref={pageRef} className="welcome-page">
      {/* Intro Image Carousel */}
      <HomeCarousel />

      {/* Hero Section */}
      <section className="welcome-hero">
        <div className="welcome-copy">
        <div className="welcome-eyebrow inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[4px] bg-[#070A15] border-2 border-[#E8C27A] text-[#E8C27A] text-caption font-bold">
          <Sparkles className="w-4 h-4 text-[#E8C27A] shrink-0" />
          <span>Web App To-Do RPG Dành Cho Sinh Viên Đại Học</span>
        </div>

        <h1 className="welcome-title font-display font-bold tracking-tight uppercase">
          <Link to="/play" className="welcome-title-link">
            <span>READY TO</span>
            <br />
            <span>BECOME</span>
            <br />
            <span className="welcome-title-accent text-[#E8C27A]">BETTER?</span>
          </Link>
        </h1>

        <p className="welcome-description text-body sm:text-lg text-[#9AA0BD] leading-relaxed">
          Biến bài vở, thói quen sinh hoạt và đồ án đại học thành những chuỗi nhiệm vụ RPG kịch tính. Nhận XP, lên cấp, duy trì streak và mở khóa nhân vật đồng hành!
        </p>

        {/* CTA Buttons */}
        <div className="welcome-actions flex flex-wrap items-center gap-3 pt-2">
          <Link to="/play" className="w-full sm:w-auto shrink-0">
            <Button variant="primary" size="lg" fullWidth className="whitespace-nowrap" icon={<ArrowRight className="w-5 h-5" />}>
              Bắt Đầu Hành Trình
            </Button>
          </Link>
          <Link to="/packages" className="w-full sm:w-auto shrink-0">
            <Button variant="secondary" size="lg" fullWidth className="whitespace-nowrap" icon={<Layers className="w-4 h-4 text-[#E8C27A]" />}>
              Xem Quest Packages
            </Button>
          </Link>
        </div>

        </div>
        {/* Character Showcase Grid */}
        <div className="welcome-showcase">
          <div className="text-caption uppercase font-bold text-[#9AA0BD] tracking-widest font-body mb-4">
            Bạn Đồng Hành Của Bạn
          </div>
          <div className="welcome-companions">
            {characters.map((char: any) => {
              const imgSrc = `${baseUrl}/${char.idle.src.replace(/^\//, '')}`;
              const charFont = isAsciiDisplay(char.displayName) ? 'font-display' : 'font-heading';
              return (
                <div
                  key={char.id}
                  className="welcome-character p-3 rounded-[8px] bg-[#1F2650] border-2 border-[#070A15] flex items-center gap-3 hover:border-[#E8C27A] transition-colors"
                >
                  <div className="w-16 h-16 flex items-center justify-center bg-[#0A0E1B] rounded-[8px] border-2 border-[#070A15] p-1 shrink-0">
                    <img
                      src={imgSrc}
                      alt={char.displayName}
                      className={`max-w-full max-h-full object-contain ${char.pixelArt ? 'pixelated' : ''}`}
                    />
                  </div>
                  <div className="text-left min-w-0">
                    <div className={`font-bold text-body text-[#F3EFE6] ${charFont}`}>{char.displayName}</div>
                    <div className="text-caption text-[#E8C27A] font-medium">{char.tagline}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3 Core Benefits */}
      <section className="welcome-section space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#F3EFE6] uppercase">
            Vì Sao Sinh Viên Yêu Thích Solo Leveling?
          </h2>
          <p className="text-caption sm:text-body text-[#9AA0BD]">
            Giải quyết triệt để vấn đề trì hoãn và quá tải bằng cơ chế game hóa thông minh
          </p>
        </div>

        <div className="welcome-benefits grid grid-cols-1 gap-4">
          <Card variant="surface" category="Personal Growth" className="p-6 space-y-3">
            <div className="w-12 h-12 rounded-[8px] bg-[#1F2650] border-2 border-[#E879D9] flex items-center justify-center text-[#E879D9]">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="font-bold font-heading text-lg text-[#F3EFE6]">
              Chống Trì Hoãn Bằng Pomodoro &amp; Streak
            </h3>
            <p className="text-caption sm:text-body text-[#9AA0BD] leading-relaxed">
              Chia nhỏ bài tập lớn thành các mini tasks 25 phút. Duy trì chuỗi ngày liên tục để tích lũy streak và không bao giờ phải thức trắng đêm trước ngày thi.
            </p>
          </Card>

          <Card variant="surface" category="Code & Technology" className="p-6 space-y-3">
            <div className="w-12 h-12 rounded-[8px] bg-[#1F2650] border-2 border-[#62B6F7] flex items-center justify-center text-[#62B6F7]">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="font-bold font-heading text-lg text-[#F3EFE6]">
              Lên Cấp &amp; Săn Đồ Thật Sự Tự Hào
            </h3>
            <p className="text-caption sm:text-body text-[#9AA0BD] leading-relaxed">
              Mỗi bài tập nộp xong mang lại XP thực tế. Mở khóa nhân vật đồng hành và theo dõi những cột mốc phát triển của bạn.
            </p>
          </Card>

          <Card variant="surface" category="Daily Quests" className="p-6 space-y-3">
            <div className="w-12 h-12 rounded-[8px] bg-[#1F2650] border-2 border-[#E8C27A] flex items-center justify-center text-[#E8C27A]">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="font-bold font-heading text-lg text-[#F3EFE6]">
              Bản Đồ Campus &amp; Đấu Trường Thi Cử
            </h3>
            <p className="text-caption sm:text-body text-[#9AA0BD] leading-relaxed">
              Mô phỏng khuôn viên trường với 9 địa điểm thực hành. Thử thách kiến thức nền tảng trong các màn đấu Boss trắc nghiệm kịch tính.
            </p>
          </Card>
        </div>
      </section>

      {/* 4 Steps How to Play */}
      <section className="welcome-section space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#F3EFE6] uppercase">
            Hành Trình Lên Cấp 4 Bước
          </h2>
          <p className="text-caption sm:text-body text-[#9AA0BD]">
            Đơn giản, trực quan và chạy hoàn toàn trên thiết bị của bạn
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { step: '01', title: 'Chọn Bạn Đồng Hành', desc: 'Chọn nhân vật RPG và đặt biệt danh thợ săn cho riêng bạn.' },
            { step: '02', title: 'Cày Daily Quests', desc: 'Hoàn thành 7 nhiệm vụ hằng ngày lúc 00:00 để tích lũy XP và giữ streak.' },
            { step: '03', title: 'Mở Khóa Gói Quest', desc: 'Khám phá các chuỗi nhiệm vụ chuyên sâu Python, Gym, AI, Deadline Survivor.' },
            { step: '04', title: 'Chọn Nhân Vật', desc: 'Chọn bạn đồng hành và mở khóa nhân vật mới khi đạt 100 XP.' },
          ].map(s => (
            <Card key={s.step} variant="surface" className="p-5 relative">
              <div className="text-2xl font-black font-num text-[#E8C27A] mb-2">
                {s.step}
              </div>
              <h4 className="font-bold font-heading text-base text-[#F3EFE6]">{s.title}</h4>
              <p className="text-caption text-[#9AA0BD] mt-1.5 leading-relaxed">{s.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Daily Quests & Packages Live Preview */}
      <section className="welcome-section welcome-previews grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Daily Quests Preview */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold font-heading text-[#F3EFE6]">Daily Quests Hôm Nay</h3>
              <p className="text-caption text-[#9AA0BD]">7 nhiệm vụ mặc định mỗi ngày</p>
            </div>
            <Link to="/play/quests" className="text-caption font-bold text-[#E8C27A] hover:underline flex items-center whitespace-nowrap">
              Xem tất cả <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {DAILY_QUESTS.slice(0, 3).map(q => (
              <div
                key={q.id}
                data-category={getCategorySlug(q.category)}
                className="welcome-preview-row pixel-frame p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-caption font-bold text-[#F3EFE6]">{q.name}</span>
                    <span className="text-caption px-1.5 py-0.5 rounded-[4px] bg-[#070A15] text-[#E8C27A] border-2 border-[#8F6F2C] font-num">
                      +{q.xp} XP
                    </span>
                  </div>
                  <p className="text-caption text-[#9AA0BD] mt-0.5 break-normal">{q.condition}</p>
                </div>
                <Link to="/play/quests" className="shrink-0">
                  <Button variant="secondary" size="sm" className="whitespace-nowrap">Cày ngay</Button>
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Featured Packages Preview */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold font-heading text-[#F3EFE6]">Gói Nhiệm Vụ Nổi Bật</h3>
              <p className="text-caption text-[#9AA0BD]">Nhiệm vụ đầu tiên luôn được thử miễn phí!</p>
            </div>
            <Link to="/packages" className="text-caption font-bold text-[#E8C27A] hover:underline flex items-center whitespace-nowrap">
              Xem catalog <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {QUEST_PACKAGES.slice(0, 3).map(p => (
              <div
                key={p.id}
                data-category={getCategorySlug(p.category)}
                className="welcome-preview-row pixel-frame p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-caption font-bold text-[#F3EFE6] ${isAsciiDisplay(p.title) ? 'font-display' : 'font-heading'}`}>{p.title}</span>
                    <span className="text-caption text-[#9AA0BD] font-body">
                      <span className="font-num text-[#E8C27A]">{p.tasks.length}</span> quests • <span className="font-num text-[#E8C27A]">+{p.clearBonusXp} XP</span> bonus
                    </span>
                  </div>
                  <p className="text-caption text-[#9AA0BD] mt-0.5 break-normal">{p.shortDescription}</p>
                </div>
                <Link to={`/packages/${p.id}`} className="shrink-0">
                  <Button variant="primary" size="sm" className="whitespace-nowrap">Chi tiết</Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="pt-12 border-t-2 border-[#070A15] space-y-6 text-center text-caption text-[#9AA0BD]">
        <div className="flex flex-wrap items-center justify-center gap-6 text-body font-semibold">
          <Link to="/about" className="hover:text-[#E8C27A] transition-colors">Về Dự Án &amp; Đội Ngũ</Link>
          <Link to="/contact" className="hover:text-[#E8C27A] transition-colors">Liên Hệ &amp; FAQ</Link>
          <Link to="/packages" className="hover:text-[#E8C27A] transition-colors">Kho Gói Quest</Link>
          <Link to="/cart" className="hover:text-[#E8C27A] transition-colors">Giỏ Hàng Demo</Link>
        </div>

        <p className="max-w-md mx-auto text-[#8E93AD] font-display">
          SOLO LEVELING © {BRAND.year}.
        </p>
      </footer>
    </div>
  );
};

