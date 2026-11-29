export interface CarouselAsset {
  src: string;
  webpSrc: string;
  width: number;
  height: number;
}

export interface HomeCarouselSlide {
  id: string;
  alt: string;
  desktop: CarouselAsset;
  mobile: CarouselAsset;
}

export const HOME_CAROUSEL_SLIDES: readonly HomeCarouselSlide[] = [
  {
    id: 'slide-1',
    alt: 'Quá tải? Quản lý nhiều việc cùng lúc',
    desktop: {
      src: '/assets/home-carousel/desktop/slide-1.png',
      webpSrc: '/assets/home-carousel/desktop/slide-1.webp',
      width: 960,
      height: 540,
    },
    mobile: {
      src: '/assets/home-carousel/mobile/slide-1.png',
      webpSrc: '/assets/home-carousel/mobile/slide-1.webp',
      width: 600,
      height: 756,
    },
  },
  {
    id: 'slide-2',
    alt: 'Tìm kiếm Google: Solo Leveling',
    desktop: {
      src: '/assets/home-carousel/desktop/slide-2.png',
      webpSrc: '/assets/home-carousel/desktop/slide-2.webp',
      width: 960,
      height: 540,
    },
    mobile: {
      src: '/assets/home-carousel/mobile/slide-2.png',
      webpSrc: '/assets/home-carousel/mobile/slide-2.webp',
      width: 600,
      height: 756,
    },
  },
  {
    id: 'slide-3',
    alt: 'Solo Leveling: biến to-do list thành trò chơi',
    desktop: {
      src: '/assets/home-carousel/desktop/slide-3.png',
      webpSrc: '/assets/home-carousel/desktop/slide-3.webp',
      width: 960,
      height: 540,
    },
    mobile: {
      src: '/assets/home-carousel/mobile/slide-3.png',
      webpSrc: '/assets/home-carousel/mobile/slide-3.webp',
      width: 600,
      height: 756,
    },
  },
  {
    id: 'slide-4',
    alt: 'Chọn nhiệm vụ, hoàn thành, nhận thưởng để xây dựng thói quen học tập và sinh hoạt',
    desktop: {
      src: '/assets/home-carousel/desktop/slide-4.png',
      webpSrc: '/assets/home-carousel/desktop/slide-4.webp',
      width: 960,
      height: 540,
    },
    mobile: {
      src: '/assets/home-carousel/mobile/slide-4.png',
      webpSrc: '/assets/home-carousel/mobile/slide-4.webp',
      width: 600,
      height: 756,
    },
  },
  {
    id: 'slide-5',
    alt: 'Chọn nhân vật, mở khóa trang phục và làm nhiệm vụ; có thể tải lên nhân vật riêng',
    desktop: {
      src: '/assets/home-carousel/desktop/slide-5.png',
      webpSrc: '/assets/home-carousel/desktop/slide-5.webp',
      width: 960,
      height: 540,
    },
    mobile: {
      src: '/assets/home-carousel/mobile/slide-5.png',
      webpSrc: '/assets/home-carousel/mobile/slide-5.webp',
      width: 600,
      height: 756,
    },
  },
];
