import Image from 'next/image';

export const ArborlyLogo = () => (
  <Image
    src="/logo.png"
    alt="Arborly Logo"
    width={45}
    height={11}
    className="h-auto w-[45px]"
  />
);
