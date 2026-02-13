import Image from 'next/image';

export const ArborlyLogo = () => (
  <Image
    src="/logo.png"
    alt="Arborly Logo"
    width={96}
    height={24}
    className="h-auto w-24"
  />
);
