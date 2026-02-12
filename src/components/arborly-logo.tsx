import Image from 'next/image';

export const ArborlyLogo = () => (
  <Image
    src="/logo.png"
    alt="Arborly Logo"
    width={60}
    height={15}
    className="h-auto w-auto"
  />
);
