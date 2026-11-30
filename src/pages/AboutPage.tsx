import React, { useEffect, useRef, useState } from 'react';
import { Card } from '../components/ui/Card.js';
import { TEAM_MEMBERS } from '../data/team.js';
import { BRAND } from '../config/brand.js';
import { Users, Sparkles, Target, ShieldCheck, User } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const pageRef = useRef<HTMLDivElement>(null);
  const [brokenAvatars, setBrokenAvatars] = useState<Record<string, boolean>>({});
  useEffect(() => {
    const page = pageRef.current;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!page || preference.matches || !('IntersectionObserver' in window)) return;
    const elements = Array.from(page.querySelectorAll<HTMLElement>('[data-about-reveal]'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const element = entry.target as HTMLElement;
        element.dataset.aboutVisible = 'true';
        delete element.dataset.aboutPending;
        observer.unobserve(element);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -16px 0px' });
    elements.forEach(element => {
      const bounds = element.getBoundingClientRect();
      if (bounds.top < window.innerHeight && bounds.bottom > 0) element.dataset.aboutVisible = 'true';
      else { element.dataset.aboutPending = 'true'; observer.observe(element); }
    });
    const revealAll = () => {
      if (!preference.matches) return;
      observer.disconnect();
      elements.forEach(element => { delete element.dataset.aboutPending; element.dataset.aboutVisible = 'true'; });
    };
    preference.addEventListener('change', revealAll);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', revealAll);
      elements.forEach(element => { delete element.dataset.aboutPending; });
    };
  }, []);
  return (
    <div ref={pageRef} className="about-page space-y-12 max-w-4xl mx-auto py-4">
      {/* Story Banner */}
      <div data-about-reveal className="about-story text-center space-y-4">
        <div className="about-story-tag inline-flex items-center gap-2 px-3.5 py-1 rounded-[4px] bg-[#1F2650] border-2 border-[#070A15] shadow-[2px_3px_0_0_rgba(0,0,0,0.35)] text-[#E8C27A] text-[12px] font-body font-bold">
          <Sparkles className="w-3.5 h-3.5 text-[#E8C27A]" />
          <span>Câu Chuyện Phát Triển</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black font-heading text-[#F3EFE6] tracking-tight uppercase">
          VỀ DỰ ÁN {BRAND.name}
        </h1>
        <p className="text-body sm:text-base font-body text-[#9AA0BD] max-w-2xl mx-auto leading-relaxed">
          Xuất phát từ nỗi trăn trở của chính những sinh viên đại học: áp lực deadline dồn dập, sự ngần ngại bắt đầu và cảm giác mơ hồ trước các kỳ thi học kỳ.
        </p>
      </div>

      {/* Origin Story & Mission */}
      <div className="about-principles grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card data-about-reveal variant="surface" className="about-card about-principle p-6 space-y-3">
          <h2 className="text-xl font-bold font-heading text-[#F3EFE6] flex items-center gap-2">
            <Target className="w-5 h-5 text-[#E8C27A]" />
            <span>Vấn Đề & Giải Pháp</span>
          </h2>
          <p className="text-caption sm:text-body font-body text-[#F3EFE6]/90 leading-relaxed">
            Sinh viên thường trì hoãn không phải vì lười biếng, mà vì công việc quá lớn và thiếu phản hồi tức thì (instant gratification).
          </p>
          <p className="text-caption sm:text-body font-body text-[#F3EFE6]/90 leading-relaxed">
            Bằng cách áp dụng cơ chế nhập vai RPG: mỗi 25 phút học bài là một lần hoàn thành nhiệm vụ, mỗi ngày kỷ luật là một nấc thang giữ chuỗi streak, và mỗi đồ án nộp trước hạn là một chiến tích hạ gục Boss Dungeon!
          </p>
        </Card>

        <Card data-about-reveal variant="surface" className="about-card about-principle p-6 space-y-3">
          <h2 className="text-xl font-bold font-heading text-[#F3EFE6] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#2DD4E6]" />
            <span>Mô Hình Hoạt Động & Bảo Mật</span>
          </h2>
          <p className="text-caption sm:text-body font-body text-[#F3EFE6]/90 leading-relaxed">
            Toàn bộ dữ liệu của bạn được lưu trữ hoàn toàn trên trình duyệt (client-side storage). Ứng dụng không thu thập dữ liệu cá nhân, không quảng cáo rác, không tạo sự phụ thuộc vào mạng.
          </p>
          <p className="text-caption sm:text-body font-body text-[#F3EFE6]/90 leading-relaxed">
            Mô hình kinh doanh tương lai: Cung cấp các Quest Packages chuyên sâu theo môn học và lộ trình kỹ năng (hiện đang chạy dưới dạng thanh toán mô phỏng demo).
          </p>
        </Card>
      </div>

      {/* Team Circular Avatars */}
      <div className="about-team space-y-6">
        <div data-about-reveal className="about-team-heading text-center">
          <h2 className="text-2xl font-black font-heading text-[#F3EFE6] uppercase flex items-center justify-center gap-2">
            <Users className="w-6 h-6 text-[#E8C27A]" />
            <span>Đội Ngũ Phát Triển</span>
          </h2>
        </div>

        <div data-about-reveal className="about-team-avatars">
          {TEAM_MEMBERS.map(member => {
            const baseUrl = (import.meta.env?.BASE_URL || './').replace(/\/$/, '');
            const avatarSrc = member.avatarUrl
              ? (member.avatarUrl.startsWith('http')
                ? member.avatarUrl
                : `${baseUrl}${member.avatarUrl.startsWith('/') ? '' : '/'}${member.avatarUrl}`)
              : undefined;

            return (
              <div key={member.id} className="about-team-member">
                <div className="about-member-circle">
                  {avatarSrc && !brokenAvatars[member.id] ? (
                    <img
                      src={avatarSrc}
                      alt={member.name}
                      referrerPolicy="no-referrer"
                      className="about-member-img"
                      onError={() => setBrokenAvatars(prev => ({ ...prev, [member.id]: true }))}
                    />
                  ) : (
                    <User className="w-8 h-8 text-[#9AA0BD]" aria-hidden="true" />
                  )}
                </div>
                <span className="about-member-label">{member.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
