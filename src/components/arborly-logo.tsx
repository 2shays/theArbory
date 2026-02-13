import Image from 'next/image';

export const ArborlyLogo = () => (
  <Image
    src="/logo.png"
    alt="Arborly Logo"
    width={128}
    height={32}
    className="h-auto w-32"
  />
);
