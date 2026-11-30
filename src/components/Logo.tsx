import clsx from 'clsx';
import logo from '@/assets/logo.webp';

export function Logo({ className }: { className?: string }) {
  return <img src={logo} alt="Los Chuys Burgers" className={clsx('object-contain', className)} />;
}
