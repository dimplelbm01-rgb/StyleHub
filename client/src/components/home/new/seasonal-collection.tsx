import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Snowflake, Sun, Leaf, Star } from "lucide-react";
import { useRegional } from "@/contexts/regional-context";

const SeasonalCollection = () => {
  const { formatCurrency } = useRegional();

  // Get current season based on month
  const getCurrentSeason = () => {
    const month = new Date().getMonth() + 1; // 1-12
    if (month >= 3 && month <= 5) return "spring";
    if (month >= 6 && month <= 8) return "summer";
    if (month >= 9 && month <= 11) return "autumn";
    return "winter";
  };

  const season = getCurrentSeason();

  const seasonalData = {
    spring: {
      title: "Spring Awakening",
      subtitle: "FRESH BEGINNINGS",
      description:
        "Embrace the renewal of spring with fresh, vibrant pieces that celebrate new beginnings and natural beauty.",
      ctaText: "Shop Spring Collection",
      ctaLink: "/products?season=spring",
      secondaryCtaText: "Spring Lookbook",
      secondaryCtaLink: "/lookbook/spring",
      backgroundImage:
        "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=1200&h=600&fit=crop",
      gradientFrom: "from-green-600/80",
      gradientTo: "to-emerald-800/60",
      icon: Leaf,
      badge: "New Season",
      stats: [
        { label: "New Arrivals", value: "150+" },
        { label: "Eco-Friendly", value: "80%" },
        { label: "Spring Colors", value: "25+" },
      ],
    },
    summer: {
      title: "Summer Vibes",
      subtitle: "HEAT WAVE COLLECTION",
      description:
        "Beat the heat in style with our breathable fabrics and vibrant summer essentials perfect for any adventure.",
      ctaText: "Shop Summer Collection",
      ctaLink: "/products?season=summer",
      secondaryCtaText: "Beach Essentials",
      secondaryCtaLink: "/lookbook/summer",
      backgroundImage:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&h=600&fit=crop",
      gradientFrom: "from-orange-600/80",
      gradientTo: "to-yellow-800/60",
      icon: Sun,
      badge: "Hot Deals",
      stats: [
        { label: "UV Protection", value: "50+" },
        { label: "Breathable", value: "100%" },
        { label: "Beach Ready", value: "200+" },
      ],
    },
    autumn: {
      title: "Autumn Elegance",
      subtitle: "COZY LAYERS",
      description:
        "Wrap yourself in warmth and style with our curated autumn collection featuring rich textures and earthy tones.",
      ctaText: "Shop Autumn Collection",
      ctaLink: "/products?season=autumn",
      secondaryCtaText: "Layering Guide",
      secondaryCtaLink: "/lookbook/autumn",
      backgroundImage:
        "https://images.unsplash.com/photo-1441447958481-a3b598441af1?w=1200&h=600&fit=crop",
      gradientFrom: "from-amber-700/80",
      gradientTo: "to-orange-900/60",
      icon: Leaf,
      badge: "Cozy Season",
      stats: [
        { label: "Warm Layers", value: "120+" },
        { label: "Earthy Tones", value: "30+" },
        { label: "Comfort Pieces", value: "180+" },
      ],
    },
    winter: {
      title: "Winter Wonderland",
      subtitle: "COLD WEATHER ESSENTIALS",
      description:
        "Stay warm and fashionable with our premium winter collection featuring luxury materials and timeless designs.",
      ctaText: "Shop Winter Collection",
      ctaLink: "/products?season=winter",
      secondaryCtaText: "Winter Guide",
      secondaryCtaLink: "/lookbook/winter",
      backgroundImage:
        "https://images.unsplash.com/photo-141848909098061-ce87b5dc3aee?w=1200&h=600&fit=crop",
      gradientFrom: "from-blue-800/80",
      gradientTo: "to-indigo-900/60",
      icon: Snowflake,
      badge: "Winter Warmth",
      stats: [
        { label: "Insulation", value: "Premium" },
        { label: "Water Resistant", value: "90%" },
        { label: "Luxury Materials", value: "100+" },
      ],
    },
  };

  const currentSeason = seasonalData[season];
  const IconComponent = currentSeason.icon;

  return (
    <section className="py-20 bg-gray-900 text-white overflow-hidden">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            {/* Season Badge */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
                <IconComponent className="w-6 h-6 text-white" />
              </div>
              <Badge className="bg-white/20 text-white border-white/30 text-sm px-4 py-2">
                {currentSeason.badge}
              </Badge>
            </div>

            {/* Subtitle */}
            <div className="space-y-2">
              <p className="text-lg font-semibold text-white/80 tracking-wider">
                {currentSeason.subtitle}
              </p>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                {currentSeason.title}
              </h2>
            </div>

            {/* Description */}
            <p className="text-xl text-white/80 leading-relaxed max-w-md">
              {currentSeason.description}
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 py-6">
              {currentSeason.stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-2xl font-bold text-white mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-white/60">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="bg-white text-gray-900 hover:bg-gray-100 px-8 py-4 text-lg font-semibold rounded-xl transition-all duration-300 hover:scale-105"
                asChild
              >
                <Link href={currentSeason.ctaLink}>
                  {currentSeason.ctaText}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>

              <Button
                variant="outline"
                size="lg"
                className="bg-white text-gray-900 hover:bg-gray-100 px-8 py-4 text-lg font-semibold rounded-xl transition-all duration-300 hover:scale-105"
                asChild
              >
                <Link href={currentSeason.secondaryCtaLink}>
                  {currentSeason.secondaryCtaText}
                </Link>
              </Button>
            </div>
          </div>

          {/* Right Content - Image */}
          <div className="relative">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden">
              {/* Background Image */}
              <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{
                  backgroundImage: `url(${currentSeason.backgroundImage})`,
                }}
              />

              {/* Gradient Overlay */}
              {/* <div className={`absolute inset-0 bg-gradient-to-br ${currentSeason.gradientFrom} ${currentSeason.gradientTo}`} /> */}

              {/* Floating Elements */}
              {/* <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4 mx-auto">
                    <IconComponent className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">
                    {season.charAt(0).toUpperCase() + season.slice(1)} 2025
                  </h3>
                  <p className="text-lg opacity-90">Limited Collection</p>
                </div>
              </div> */}

              {/* Decorative Elements */}
              {/* <div className="absolute top-6 right-6 w-16 h-16 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
                <Star className="w-8 h-8 text-white" />
              </div> */}

              <div className="absolute bottom-6 left-6 text-white">
                <div className="text-3xl font-bold">2025</div>
                <div className="text-sm opacity-80">Collection</div>
              </div>
            </div>

            {/* Floating Card */}
            <div className="absolute -bottom-6 -left-6 bg-white text-gray-900 p-6 rounded-2xl shadow-xl max-w-xs">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Star className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-semibold">Premium Quality</div>
                  <div className="text-sm text-gray-600">Curated Selection</div>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                Handpicked pieces from top designers worldwide
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SeasonalCollection;