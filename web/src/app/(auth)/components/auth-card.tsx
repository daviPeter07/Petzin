import type { ReactNode } from 'react';
import type { MascotMood } from '@/app/(auth)/utils/types';
import { AuthMascot } from './auth-mascot';

type AuthCardProps = {
  mood: MascotMood;
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthCard({
  mood,
  title,
  description,
  children,
}: AuthCardProps) {
  return (
    <div className="flex w-full flex-col items-center">
      <AuthMascot mood={mood} />
      <div className="bg-card relative z-10 w-full rounded-3xl border px-6 pt-10 pb-7 shadow-[0_12px_40px_-16px_rgb(29_43_37/0.25)] sm:px-9 sm:pt-12 sm:pb-9">
        <div className="mb-7 space-y-1.5 text-center">
          <h1 className="font-heading text-3xl font-bold tracking-tight">
            {title}
          </h1>
          <p className="text-muted-foreground">{description}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
