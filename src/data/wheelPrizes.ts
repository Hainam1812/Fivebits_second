/**
 * Cấu hình 8 ô phần thưởng của Vòng Quay May Mắn (Mốc LV.30).
 * Chỉnh trọng số tại đây (xác suất trúng = weight / tổng weight của các ô).
 */

export const WHEEL_UNLOCK_LEVEL = 30;
export const WHEEL_REAL_SPIN_STORAGE_KEY = 'reward:wheel:v1';

export type WheelPrizeIconKey =
  | 'cash'
  | 'polo'
  | 'plush'
  | 'ps5'
  | 'headphones'
  | 'milo'
  | 'cap'
  | 'extra_spin';

export interface WheelPrizeDef {
  id: string;
  label: string;
  /** Đường dẫn ảnh thật đặt trong public/assets/rewards/ (vd. /assets/rewards/cash-500k.png) */
  image?: string;
  /** Ảnh SVG dự phòng nếu chưa đặt file PNG thật vào public/assets/rewards/ */
  fallbackImage?: string;
  /** Kiểu cắt khung riêng (vd. 'headphones' chỉ giữ vùng tai nghe bên trái, ẩn chữ Black Friday & tem bên phải) */
  imageCrop?: 'headphones';
  iconKey: WheelPrizeIconKey;
  /** Chỉnh trọng số tại đây */
  weight: number;
  /** Ô "+1 lượt quay thử": chỉ cộng thêm 1 lượt quay thử miễn phí trong phiên */
  isExtraSpin?: boolean;
}

export const WHEEL_PRIZES: readonly WheelPrizeDef[] = [
  {
    id: 'prize-cash-500k',
    label: '500K tiền mặt',
    image: '/assets/rewards/cash-500k.png',
    fallbackImage: '/assets/rewards/wheel-cash-500k.svg',
    iconKey: 'cash',
    weight: 3, // Chỉnh trọng số tại đây
  },
  {
    id: 'prize-polo-hcmus',
    label: 'Áo khoa',
    image: '/assets/rewards/polo-hcmus.png',
    fallbackImage: '/assets/rewards/wheel-polo-hcmus.svg',
    iconKey: 'polo',
    weight: 15, // Chỉnh trọng số tại đây
  },
  {
    id: 'prize-plush-fit',
    label: 'Gấu bông khoa',
    image: '/assets/rewards/plush-fit.png',
    fallbackImage: '/assets/rewards/wheel-plush-fit.svg',
    iconKey: 'plush',
    weight: 15, // Chỉnh trọng số tại đây
  },
  {
    id: 'prize-ps5',
    label: 'PS5',
    image: '/assets/rewards/ps5.png',
    fallbackImage: '/assets/rewards/wheel-ps5.svg',
    iconKey: 'ps5',
    weight: 2, // Chỉnh trọng số tại đây
  },
  {
    id: 'prize-headphones-sony',
    label: 'Tai nghe Sony',
    image: '/assets/rewards/headphones-sony.png',
    fallbackImage: '/assets/rewards/wheel-headphones-sony.svg',
    iconKey: 'headphones',
    weight: 5, // Chỉnh trọng số tại đây
  },
  {
    id: 'prize-milo-box',
    label: 'Thùng sữa Milo',
    image: '/assets/rewards/milo-box.png',
    fallbackImage: '/assets/rewards/wheel-milo-box.svg',
    iconKey: 'milo',
    weight: 30, // Chỉnh trọng số tại đây
  },
  {
    id: 'prize-cap-hcmus',
    label: 'Mũ khoa',
    image: '/assets/rewards/cap-hcmus.png',
    fallbackImage: '/assets/rewards/wheel-cap-hcmus.svg',
    iconKey: 'cap',
    weight: 20, // Chỉnh trọng số tại đây
  },
  {
    id: 'prize-extra-spin',
    label: '+1 lượt quay thử',
    iconKey: 'extra_spin',
    weight: 10, // Chỉnh trọng số tại đây
    isExtraSpin: true,
  },
];
