"use client";

import Image from "next/image";

// Logo completo com texto MAX.APP (fundo escuro)
export function LogoFull({ height = 48 }: { height?: number }) {
  return (
    <Image
      src="/logos/logo-full.png"
      alt="MAX.APP"
      width={Math.round(height * 2.5)}
      height={height}
      className="object-contain"
      priority
    />
  );
}

// Logo simplificado — apenas M com seta (fundo escuro)
export function LogoIcon({ size = 32 }: { size?: number }) {
  return (
    <Image
      src="/logos/logo-icon.png"
      alt="MAX.APP"
      width={Math.round(size * 1.5)}
      height={size}
      className="object-contain"
    />
  );
}

// Logo padrão — alias para LogoFull
export function Logo({ size = 32 }: { size?: number; white?: boolean }) {
  return <LogoFull height={size} />;
}

// Logo Quantic para "powered by"
export function QuanticLogo({ size = 24 }: { size?: number }) {
  return (
    <Image
      src="/logos/quantic.png"
      alt="Quantic"
      width={size * 4}
      height={size}
      className="object-contain"
    />
  );
}

// "Powered by Quantic" — componente completo reutilizável
export function PoweredByQuantic() {
  return (
    <div className="flex items-center justify-center gap-2 py-4">
      <span className="text-sm text-text-muted">powered by</span>
      <QuanticLogo size={22} />
    </div>
  );
}
