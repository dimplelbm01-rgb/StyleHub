import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface HeroSlide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
  backgroundImage: string;
  // backgroundGradient: string;
  textColor: string;
}

const heroSlides: HeroSlide[] = [
  // {
  //   id: 1,
  //   title: "Summer Fashion 2025",
  //   subtitle: "NEW ARRIVALS",
  //   description:
  //     "Discover the latest trends and styles that will make you stand out this season",
  //   ctaText: "Shop Collection",
  //   ctaLink: "/products?featured=true",
  //   secondaryCtaText: "Watch Lookbook",
  //   secondaryCtaLink: "/lookbook",
  //   backgroundImage:
  //     "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=600&fit=crop",
  //   // backgroundGradient: "from-purple-900/60 via-pink-900/40 to-orange-800/60",
  //   textColor: "text-white",
  // },
  {
    id: 2,
    title: "Urban Streetwear",
    subtitle: "EXCLUSIVE DROP",
    description:
      "Limited edition pieces inspired by street culture and modern lifestyle",
    ctaText: "Explore Now",
    ctaLink: "/products?category=streetwear",
    backgroundImage:
      "https://images.pexels.com/photos/5868741/pexels-photo-5868741.jpeg?_gl=1*146waau*_ga*OTQxMjY4MTgyLjE3NDkxODQyMDE.*_ga_8JE65Q40S6*czE3NTA3NDM1MzkkbzE0JGcxJHQxNzUwNzQ0MzYyJGoyNCRsMCRoMA..",
    // backgroundGradient: "from-gray-900/70 via-blue-900/50 to-purple-900/60",
    textColor: "text-white",
  },
  {
    id: 3,
    title: "Elegant Evening",
    subtitle: "PREMIUM COLLECTION",
    description:
      "Sophisticated designs for special occasions and memorable moments",
    ctaText: "View Collection",
    ctaLink: "/products?category=evening",
    backgroundImage:
      "https://images.unsplash.com/photo-1612902563773-8090b68d780c?q=80&w=1037&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    // backgroundGradient: "from-emerald-900/60 via-teal-800/40 to-cyan-900/60",
    textColor: "text-white",
  },
  {
    id: 4,
    title: "Casual Comfort",
    subtitle: "EVERYDAY ESSENTIALS",
    description:
      "Comfortable and stylish pieces perfect for your daily adventures",
    ctaText: "Shop Essentials",
    ctaLink: "/products?category=casual",
    backgroundImage:
      "https://images.pexels.com/photos/318236/pexels-photo-318236.jpeg?_gl=1*1wrzx7v*_ga*OTQxMjY4MTgyLjE3NDkxODQyMDE.*_ga_8JE65Q40S6*czE3NTA3NDM1MzkkbzE0JGcxJHQxNzUwNzQzNzAwJGo3JGwwJGgw",
    // backgroundGradient: "from-amber-900/60 via-orange-800/40 to-red-900/60",
    textColor: "text-white",
  },
  {
    id: 5,
    title: "Athletic Performance",
    subtitle: "SPORT COLLECTION",
    description:
      "High-performance activewear designed for your fitness journey",
    ctaText: "Get Active",
    ctaLink: "/products?category=sportswear",
    backgroundImage:
      "https://images.pexels.com/photos/845434/pexels-photo-845434.jpeg?_gl=1*68jgvk*_ga*OTQxMjY4MTgyLjE3NDkxODQyMDE.*_ga_8JE65Q40S6*czE3NTA3NDM1MzkkbzE0JGcxJHQxNzUwNzQzNjUzJGo1NCRsMCRoMA..",
    // backgroundGradient: "from-slate-900/70 via-gray-800/50 to-zinc-900/60",
    textColor: "text-white",
  },
  {
    id: 6,
    title: "Luxury Edition",
    subtitle: "DESIGNER PICKS",
    description:
      "Curated selection of premium designer pieces for the discerning shopper",
    ctaText: "Discover Luxury",
    ctaLink: "/products?category=luxury",
    backgroundImage:
      "https://images.pexels.com/photos/1549200/pexels-photo-1549200.jpeg?_gl=1*1hk8bem*_ga*OTQxMjY4MTgyLjE3NDkxODQyMDE.*_ga_8JE65Q40S6*czE3NTA3NDM1MzkkbzE0JGcxJHQxNzUwNzQzNTkyJGo3JGwwJGgw",
    // backgroundGradient: "from-rose-900/60 via-pink-800/40 to-purple-900/60",
    textColor: "text-white",
  },
];

const HeroCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + heroSlides.length) % heroSlides.length,
    );
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const toggleAutoPlay = () => {
    setIsAutoPlaying(!isAutoPlaying);
  };

  return (
    <section className="relative h-[40vh] md:h-[90vh] md:min-h-[600px] overflow-hidden">
      {/* Slides Container */}
      <div className="relative w-full h-full">
        {heroSlides.map((slide, index) => (
          <div
            key={slide.id}
            className={cn(
              "absolute inset-0 transition-all duration-1000 ease-in-out",
              index === currentSlide
                ? "opacity-100 scale-100"
                : "opacity-0 scale-105",
            )}
          >
            {/* Background Image */}
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url(${slide.backgroundImage})` }}
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-black/40 z-10" />

            {/* <img src={slide.backgroundImage} alt="" /> */}

            {/* Gradient Overlay */}
            {/* <div
              className={cn(
                "absolute inset-0 bg-gradient-to-r",
                slide.backgroundGradient,
              )}
            /> */}

            {/* Content */}
            <div className="relative h-full flex items-center z-10">
              <div className="container mx-auto px-6 lg:px-8">
                <div className="max-w-3xl">
                  {/* Subtitle */}
                  <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm text-[12px] sm:text-sm font-semibold text-white mt-3 sm:mb-6">
                    <span className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></span>
                    {slide.subtitle}
                  </div>

                  {/* Main Title */}
                  <h1
                    className={cn(
                      "text-[22px] sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-2 sm:mb-6 leading-tight text-[black]",
                      slide.textColor,
                    )}
                  >
                    {slide.title.split(" ").map((word, i) => (
                      <span
                        key={i}
                        className="inline-block animate-fade-in-up"
                        style={{ animationDelay: `${i * 0.1}s` }}
                      >
                        {word}{" "}
                      </span>
                    ))}
                  </h1>

                  {/* Description */}
                  <p
                    className={cn(
                      "text-[16px] sm:text-xl md:text-2xl mb-6 sm:mb-8 max-w-2xl leading-relaxed",
                      slide.textColor,
                    )}
                  >
                    {slide.description}
                  </p>

                  {/* CTA Buttons */}
                  <div className="flex sm:flex-col sm:flex-row flex-warp gap-4 hidden sm:block">
                    <Button
                      size="lg"
                      className="bg-white text-black px-3 !py-2  sm:px-8 sm:py-4 text-[14px] sm:text-lg font-[200] sm:font-semibold rounded-xl transition-all duration-300 hover:scale-105"
                      asChild
                    >
                      <Link href={slide.ctaLink}>{slide.ctaText}</Link>
                    </Button>

                    {slide.secondaryCtaText && (
                      <Button
                        variant="outline"
                        size="lg"
                        className="border-white text-black sm:px-8 sm:py-4 text-[14px] sm:text-lg font-[200] sm:font-semibold rounded-xl transition-all duration-300"
                        asChild
                      >
                        <Link href={slide.secondaryCtaLink!}>
                          <Play className="w-5 h-5 mr-2" />
                          {slide.secondaryCtaText}
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white transition-all duration-300 z-10 hidden sm:block"
      >
        <ChevronLeft className="w-6 h-6 mx-auto" />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white transition-all duration-300 z-10 hidden sm:block"
      >
        <ChevronRight className="w-6 h-6 mx-auto" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
        {heroSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={cn(
              "w-1.5 sm:w-3 h-1.5 sm:h-3 rounded-full transition-all duration-300",
              index === currentSlide
                ? "bg-white w-6 sm:w-8"
                : "bg-white/50 hover:bg-white/70",
            )}
          />
        ))}
      </div>

      {/* Auto-play Control */}
      <button
        onClick={toggleAutoPlay}
        className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white hover:bg-white/30 transition-all duration-300 z-10 hidden sm:block"
      >
        {isAutoPlaying ? (
          <div className="w-3 h-3 bg-white mx-auto" />
        ) : (
          <Play className="w-4 h-4 mx-auto ml-1" />
        )}
      </button>
    </section>
  );
};

export default HeroCarousel;
