"use client";

import Link from "next/link";
import ShotStage from "@/components/ShotStage";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const SplitSection = ({ 
  title, 
  subtitle, 
  description, 
  features = [], 
  image,
  reverse = false,
  ctaText = "Ver más",
  ctaLink = "/contact"
}) => {
  return (
    <section className="py-12 lg:py-20 overflow-hidden relative">
      {/* Background glow specific to this section */}
      <div className={`absolute top-1/2 -translate-y-1/2 ${reverse ? '-left-20' : '-right-20'} w-96 h-96 bg-accent/10 blur-[120px] rounded-full pointer-events-none`}></div>

      <div className="container mx-auto px-4">
        <div className={`flex flex-col ${reverse ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-8 lg:gap-14`}>
          
          {/* Text Content */}
          <div className="w-full lg:w-1/2 space-y-6">
            <div>
              <h3 className="text-accent font-mono text-sm tracking-widest uppercase mb-4">{subtitle}</h3>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold font-syne text-white leading-tight tracking-tight mb-4">
                {title}
              </h2>
              <p className="text-white/70 text-lg leading-relaxed">
                {description}
              </p>
            </div>

            {features.length > 0 && (
              <div className="space-y-4">
                {features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-accent shrink-0 mt-0.5" />
                    <span className="text-white/80">{feature}</span>
                  </div>
                ))}
              </div>
            )}

            <Link
              href={ctaLink}
              className="inline-flex items-center gap-2 px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white font-medium transition-all group"
            >
              {ctaText}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Captura real con marco de ventana */}
          <div className="w-full lg:w-1/2">
            {image && <ShotStage {...image} reverse={reverse} />}
          </div>

        </div>
      </div>
    </section>
  );
};

export default SplitSection;
