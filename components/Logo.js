
'use client';

import React from 'react';
import Image from 'next/image';

interface LogoProps {
  className?: string;
  withText?: boolean;
}

export default function LogoChambaago({ className = '', withText = true }: LogoProps) {
  return (
    <div className={`flex items-center space-x-3 select-none ${className}`}>
      {/* Contenedor del Isotipo del Logo */}
      <div className="relative w-12 h-12 md:w-14 md:h-14 transition-transform hover:scale-105 duration-200">
        <div className="absolute inset-0 bg-gradient-to-br from-[#5bbbb9] to-[#3a8b89] rounded-2xl shadow-md overflow-hidden flex items-center justify-center">
          <Image 
            src="/logo.png" 
            alt="Chambaago Logo Oficial" 
            fill
            sizes="(max-w-7xl) 100vw"
            priority
            className="object-cover p-1.5"
          />
        </div>
      </div>

      {/* Nombre de la Marca con Tipografía Estructurada */}
      {withText && (
        <div className="flex flex-col justify-center leading-none">
          <span className="text-2xl md:text-3xl font-black tracking-tight text-[#1a4f63]">
            CHAMBA<span className="text-[#4ca6a4]">AGO</span>
          </span>
          <span className="text-[10px] md:text-xs font-bold tracking-widest text-[#4ca6a4] uppercase mt-0.5 pl-0.5">
            .com
          </span>
        </div>
      )}
    </div>
  );
}

