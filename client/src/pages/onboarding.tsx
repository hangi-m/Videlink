import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, MapPin, Calendar, Users } from "lucide-react";
import type { Mood } from "@shared/schema";

const MOOD_OPTIONS: { value: Mood; label: string; description: string; color: string }[] = [
  { value: "healing", label: "힐링", description: "마음의 평화를 찾는", color: "bg-green-100 text-green-800" },
  { value: "modern", label: "모던", description: "현대적이고 세련된", color: "bg-blue-100 text-blue-800" },
  { value: "retro", label: "레트로", description: "향수를 자극하는", color: "bg-pink-100 text-pink-800" },
  { value: "family", label: "가족", description: "온 가족이 함께", color: "bg-orange-100 text-orange-800" },
  { value: "experimental", label: "실험적", description: "새롭고 독특한", color: "bg-purple-100 text-purple-800" },
  { value: "classic", label: "클래식", description: "전통적이고 우아한", color: "bg-yellow-100 text-yellow-800" },
  { value: "outdoor", label: "야외", description: "자연과 함께하는", color: "bg-emerald-100 text-emerald-800" },
  { value: "minimal", label: "미니멀", description: "간결하고 깔끔한", color: "bg-slate-100 text-slate-800" }
];

export default function OnboardingPage() {
  const [, setLocation] = useLocation();
  const [selectedMoods, setSelectedMoods] = useState<Mood[]>([]);

  const toggleMood = (mood: Mood) => {
    setSelectedMoods(prev => 
      prev.includes(mood) 
        ? prev.filter(m => m !== mood)
        : [...prev, mood]
    );
  };

  const handleContinue = () => {
    // Store preferences in localStorage for MVP
    localStorage.setItem('user_moods', JSON.stringify(selectedMoods));
    setLocation('/');
  };

  const handleKakaoLogin = () => {
    // Mock Kakao login for MVP
    console.log('Kakao login clicked - will integrate in production');
    // For now, just continue to app
    handleContinue();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-mint-50 to-pink-50 p-4">
      <div className="max-w-2xl mx-auto pt-12">
        
        {/* Welcome Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <Heart className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold text-gray-900">Vibelink</h1>
          </div>
          <p className="text-lg text-gray-600 mb-2">
            당신의 취향에 맞는 이벤트를 찾아드려요
          </p>
          <p className="text-sm text-gray-500">
            관심있는 분위기를 선택해주세요 (복수 선택 가능)
          </p>
        </div>

        {/* Mood Selection */}
        <Card className="mb-8" data-testid="mood-selection-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              선호하는 분위기
            </CardTitle>
            <CardDescription>
              어떤 분위기의 이벤트에 관심이 있으신가요?
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {MOOD_OPTIONS.map((mood) => (
                <button
                  key={mood.value}
                  onClick={() => toggleMood(mood.value)}
                  data-testid={`mood-chip-${mood.value}`}
                  className={`
                    p-4 rounded-lg border-2 transition-all hover:scale-105
                    ${selectedMoods.includes(mood.value)
                      ? 'border-primary bg-primary/10 shadow-md'
                      : 'border-gray-200 hover:border-gray-300'
                    }
                  `}
                >
                  <div className="text-left">
                    <Badge className={`${mood.color} mb-2`}>
                      {mood.label}
                    </Badge>
                    <p className="text-sm text-gray-600">{mood.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Login Section */}
        <Card className="mb-8" data-testid="login-section">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              로그인
            </CardTitle>
            <CardDescription>
              더 맞춤화된 추천을 받으려면 로그인해주세요
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              onClick={handleKakaoLogin}
              className="w-full bg-yellow-400 hover:bg-yellow-500 text-black"
              data-testid="button-kakao-login"
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 3C6.48 3 2 6.48 2 10.8c0 2.82 1.95 5.31 4.85 6.74l-.95 3.52c-.08.31.22.58.5.45l4.26-2.85c.45.06.91.1 1.38.1 5.52 0 10-3.48 10-7.8S17.52 3 12 3z"/>
              </svg>
              카카오로 시작하기
            </Button>
            <Button 
              variant="outline" 
              onClick={handleContinue}
              className="w-full"
              data-testid="button-continue-guest"
            >
              게스트로 둘러보기
            </Button>
          </CardContent>
        </Card>

        {/* Continue Button */}
        <div className="text-center">
          <Button
            onClick={handleContinue}
            disabled={selectedMoods.length === 0}
            size="lg"
            className="px-12 py-3"
            data-testid="button-continue"
          >
            <Calendar className="w-5 h-5 mr-2" />
            이벤트 둘러보기 ({selectedMoods.length}개 선택)
          </Button>
          
          {selectedMoods.length === 0 && (
            <p className="text-sm text-gray-500 mt-2">
              최소 1개 이상의 분위기를 선택해주세요
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-sm text-gray-400">
          <p>© 2024 Vibelink. 당신의 취향을 찾아가는 여정</p>
        </div>
      </div>
    </div>
  );
}