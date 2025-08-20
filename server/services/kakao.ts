export interface KakaoCoordinates {
  lat: number;
  lng: number;
}

export interface KakaoDirectionsResult {
  polyline: string;
  distance: number;
  duration: number;
  orderedStops: string[];
}

export async function getCoordinatesFromAddress(address: string): Promise<KakaoCoordinates | null> {
  try {
    const response = await fetch(
      `https://dapi.kakao.com/v2/local/search/address.json?query=${encodeURIComponent(address)}`,
      {
        headers: {
          'Authorization': `KakaoAK ${process.env.KAKAO_REST_API_KEY}`
        }
      }
    );

    const data = await response.json();
    
    if (data.documents && data.documents.length > 0) {
      const { x, y } = data.documents[0];
      return {
        lat: parseFloat(y),
        lng: parseFloat(x)
      };
    }
    
    return null;
  } catch (error) {
    console.error('Failed to get coordinates from Kakao:', error);
    return null;
  }
}

export async function generateRoute(
  waypoints: Array<{ lat: number; lng: number; name?: string }>,
  mode: 'walk' | 'drive' = 'walk'
): Promise<KakaoDirectionsResult> {
  try {
    // For simplicity, we'll create a basic route
    // In a real implementation, you'd use Kakao's direction API
    
    const orderedStops = waypoints.map((_, index) => `stop_${index}`);
    
    // Calculate approximate distance and duration
    let totalDistance = 0;
    let totalDuration = 0;
    
    for (let i = 0; i < waypoints.length - 1; i++) {
      const distance = calculateDistance(
        waypoints[i].lat, waypoints[i].lng,
        waypoints[i + 1].lat, waypoints[i + 1].lng
      );
      totalDistance += distance;
    }
    
    // Estimate duration based on mode
    const speed = mode === 'walk' ? 5 : 40; // km/h
    totalDuration = (totalDistance / speed) * 60; // minutes
    
    // Generate a simple polyline (in real implementation, use Kakao's polyline)
    const polyline = encodePolyline(waypoints);
    
    return {
      polyline,
      distance: totalDistance,
      duration: totalDuration,
      orderedStops
    };
  } catch (error) {
    console.error('Failed to generate route:', error);
    throw new Error('Route generation failed');
  }
}

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function encodePolyline(waypoints: Array<{ lat: number; lng: number }>): string {
  // Simplified polyline encoding
  return waypoints.map(wp => `${wp.lat},${wp.lng}`).join('|');
}

export function generateKakaoMapUrl(lat: number, lng: number, name?: string): string {
  const encodedName = name ? encodeURIComponent(name) : '';
  return `https://map.kakao.com/link/to/${encodedName},${lat},${lng}`;
}

export function generateKakaoShareUrl(
  type: 'event' | 'itinerary',
  id: string,
  title: string,
  description?: string,
  imageUrl?: string
): string {
  const baseUrl = process.env.REPLIT_DOMAINS?.split(',')[0] || 'localhost:5000';
  const url = `https://${baseUrl}/${type}/${id}`;
  
  return `https://sharer.kakao.com/talk/friends/?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
}
