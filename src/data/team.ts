export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  favoriteQuest: string;
  avatarUrl?: string;
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'member-01',
    name: 'Thảo Vy',
    role: 'Product Lead & Architecture',
    bio: 'Chịu trách nhiệm định hình tầm nhìn sản phẩm SOLO LEVELING, thiết kế luồng người dùng và kiến trúc hệ thống ledger.',
    favoriteQuest: 'Morning Spawn',
    avatarUrl: '/assets/team/thaovy.png',
  },
  {
    id: 'member-02',
    name: 'Ngọc Hân',
    role: 'Frontend & UI/UX Designer',
    bio: 'Xây dựng hệ thống design tokens dark fantasy, giao diện mobile-first và hoạt họa cảm xúc chiến đấu cho nhân vật.',
    favoriteQuest: 'Bug Hunter',
    avatarUrl: '/assets/team/ngochan.png',
  },
  {
    id: 'member-03',
    name: 'Hải Nam',
    role: 'Domain Logic & Game Engine',
    bio: 'Hiện thực hóa công thức level, logic streak, hệ thống chống cộng dồn trùng lặp XP và bộ câu hỏi Đấu trường thi cử.',
    favoriteQuest: 'Academic Comeback',
    avatarUrl: '/assets/team/hainam.png',
  },
  {
    id: 'member-04',
    name: 'Mỹ Tuyên',
    role: 'Campus Map & Event System',
    bio: 'Thiết kế bản đồ Campus trực quan, hệ thống độ thân quen từng địa điểm và cơ chế kích hoạt các mùa sự kiện.',
    favoriteQuest: 'Touch Grass, Literally',
    avatarUrl: '/assets/team/mytuyen.png',
  },
  {
    id: 'member-05',
    name: 'Nam Phương',
    role: 'Cosmetics & Character Importer',
    bio: 'Phát triển script nhập nhân vật động, hệ thống 8 slot trang phục và tủ đồ tùy biến cho người chơi.',
    favoriteQuest: 'Deadline Slayer',
    avatarUrl: '/assets/team/namphuong.png',
  },
];
