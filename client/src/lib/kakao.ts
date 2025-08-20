import type { KakaoMap } from "@/types";

declare global {
  interface Window {
    kakao: {
      maps: {
        load: (callback: () => void) => void;
        Map: new (container: HTMLElement, options: any) => KakaoMap;
        LatLng: new (lat: number, lng: number) => any;
        Marker: new (options: any) => any;
        InfoWindow: new (options: any) => any;
        Polyline: new (options: any) => any;
        MarkerClusterer: new (options: any) => any;
        Size: new (width: number, height: number) => any;
        Point: new (x: number, y: number) => any;
        MarkerImage: new (src: string, size: any, options?: any) => any;
        services: {
          Geocoder: new () => any;
        };
      };
    };
  }
}

export const KAKAO_APP_KEY = import.meta.env.VITE_KAKAO_JAVASCRIPT_KEY || '';

export function loadKakaoMaps(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.kakao && window.kakao.maps) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_APP_KEY}&libraries=services,clusterer&autoload=false`;
    script.onload = () => {
      window.kakao.maps.load(() => {
        resolve();
      });
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

export function createMoodMarkerImage(mood: string): any {
  const colors = {
    healing: '#A8E6CF',
    modern: '#8BCDF3',
    retro: '#FFB3D9',
    family: '#FFE4B5',
    experimental: '#C8B2DB',
    classic: '#F5DEB3',
    outdoor: '#90EE90',
    minimal: '#E6E6FA'
  };

  const color = colors[mood as keyof typeof colors] || '#8BCDF3';
  
  // Create SVG marker
  const svgMarker = `
    <svg width="24" height="32" viewBox="0 0 24 32" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 0C5.4 0 0 5.4 0 12s12 20 12 20 12-13.6 12-20S18.6 0 12 0z" fill="${color}" stroke="#fff" stroke-width="2"/>
      <circle cx="12" cy="12" r="5" fill="#fff"/>
    </svg>
  `;

  const svgBlob = new Blob([svgMarker], { type: 'image/svg+xml' });
  const svgUrl = URL.createObjectURL(svgBlob);
  
  const imageSize = new window.kakao.maps.Size(24, 32);
  const imageOption = { offset: new window.kakao.maps.Point(12, 32) };
  
  return new window.kakao.maps.MarkerImage(svgUrl, imageSize, imageOption);
}

export function generateKakaoMapLink(lat: number, lng: number, name?: string): string {
  const encodedName = name ? encodeURIComponent(name) : '';
  return `https://map.kakao.com/link/to/${encodedName},${lat},${lng}`;
}

export function shareToKakao(params: {
  url: string;
  title: string;
  description?: string;
  imageUrl?: string;
}) {
  if (!window.Kakao) {
    console.error('Kakao SDK not loaded');
    return;
  }

  window.Kakao.Share.sendDefault({
    objectType: 'feed',
    content: {
      title: params.title,
      description: params.description || '',
      imageUrl: params.imageUrl || '',
      link: {
        mobileWebUrl: params.url,
        webUrl: params.url,
      },
    },
    buttons: [
      {
        title: '자세히 보기',
        link: {
          mobileWebUrl: params.url,
          webUrl: params.url,
        },
      },
    ],
  });
}
