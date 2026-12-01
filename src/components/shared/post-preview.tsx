"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Post } from "@/lib/types";

export function PostPreview({ post }: { post: Post }) {
  const [slide, setSlide] = useState(0);
  const slides = post.carouselSlides.length > 0 ? post.carouselSlides : [post.posterImageUrl];
  const prev = () => setSlide((s) => (s - 1 + slides.length) % slides.length);
  const next = () => setSlide((s) => (s + 1) % slides.length);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">LinkedIn post</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="overflow-hidden rounded-lg border bg-muted/30">
            <div className="relative aspect-[1200/627] w-full">
              <Image src={post.posterImageUrl} alt="LinkedIn poster preview" fill className="object-cover" />
            </div>
          </div>
          <div className="rounded-lg border bg-background p-4">
            <p className="whitespace-pre-wrap text-sm leading-6 text-foreground/90">{post.linkedinText}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Instagram carousel</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative overflow-hidden rounded-lg border bg-muted/30">
            <div className="relative aspect-square w-full">
              <Image src={slides[slide]} alt={`Carousel slide ${slide + 1} of ${slides.length}`} fill className="object-cover" />
            </div>
            {slides.length > 1 && (
              <>
                <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
                  {slides.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSlide(i)}
                      className={`h-2 w-2 rounded-full ${i === slide ? "bg-white" : "bg-white/40"}`}
                      aria-label={`Go to slide ${i + 1}`}
                    />
                  ))}
                </div>
                <div className="absolute inset-y-0 left-2 flex items-center">
                  <Button variant="secondary" size="icon" onClick={prev} aria-label="Previous slide" className="size-8 rounded-full bg-black/40 hover:bg-black/60">
                    <ChevronLeft className="size-4" />
                  </Button>
                </div>
                <div className="absolute inset-y-0 right-2 flex items-center">
                  <Button variant="secondary" size="icon" onClick={next} aria-label="Next slide" className="size-8 rounded-full bg-black/40 hover:bg-black/60">
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </>
            )}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Slide {slide + 1} of {slides.length}. Swipe or use arrows to preview.</p>
        </CardContent>
      </Card>
    </div>
  );
}
