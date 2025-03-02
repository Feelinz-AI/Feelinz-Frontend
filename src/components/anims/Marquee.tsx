"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { partner1, partner2, partner3, partner4, partner5 } from "@/constants/icons";
import { cn } from "@/lib/utils";

const images = [partner1, partner2, partner3, partner4, partner5];

const Marquee = () => {
  const [start, setStart] = useState(false);
  const direction = "left";
  const speed = "normal" as string;
  const pauseOnHover = true;
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    addAnimation();
  }, []);

  function addAnimation() {
    if (containerRef.current && scrollerRef.current) {
      const scrollerContent = Array.from(scrollerRef.current.children);

      scrollerContent.forEach(item => {
        const duplicatedItem = item.cloneNode(true);
        if (scrollerRef.current) {
          scrollerRef.current.appendChild(duplicatedItem);
        }
      });

      getDirection();
      getSpeed();
      setStart(true);
    }
  }
  const getDirection = () => {
    if (containerRef?.current) {
      if (direction === "left") {
        containerRef?.current.style.setProperty("--animation-direction", "forwards");
      } else {
        containerRef?.current.style.setProperty("--animation-direction", "reverse");
      }
    }
  };
  const getSpeed = () => {
    if (containerRef.current) {
      if (speed === "fast") {
        containerRef.current.style.setProperty("--animation-duration", "20s");
      } else if (speed === "normal") {
        containerRef.current.style.setProperty("--animation-duration", "40s");
      } else {
        containerRef.current.style.setProperty("--animation-duration", "80s");
      }
    }
  };
  return (
    <div
      ref={containerRef}
      className={cn(
        "scroller relative z-20 w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_20%,black_80%,transparent)]",
      )}
    >
      <ul
        ref={scrollerRef}
        className={cn(
          "row-flex-btwn w-max min-w-full shrink-0 flex-nowrap gap-16 py-4 max-sm:gap-8",
          start && "animate-scroll",
          pauseOnHover && "hover:[animation-play-state:paused]",
        )}
      >
        {images.map((img, idx) => (
          <li className="relative h-[30px] w-[100px] sm:h-[50px] sm:w-[150px] min-w-min flex-shrink-0" key={idx}>
            <Image src={img} className="object-contain" alt="" />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Marquee;
