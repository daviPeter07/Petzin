import { CatIcon, DogIcon, RabbitIcon, type LucideIcon } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import type { PetSpecies } from '@/schemas/pet';

const SPECIES_ICONS: Record<PetSpecies, LucideIcon> = {
  DOG: DogIcon,
  CAT: CatIcon,
  OTHER: RabbitIcon,
};

type PetAvatarProps = {
  name: string;
  species: PetSpecies;
  photoUrl: string | null;
  className?: string;
};

/** The pet's photo, or its species icon while there is none. */
export function PetAvatar({
  name,
  species,
  photoUrl,
  className,
}: PetAvatarProps) {
  const Icon = SPECIES_ICONS[species];

  return (
    <Avatar className={cn('size-9 after:rounded-[inherit]', className)}>
      {photoUrl && (
        <AvatarImage
          src={photoUrl}
          alt={`Foto de ${name}`}
          className="rounded-[inherit]"
        />
      )}
      <AvatarFallback className="bg-primary/10 text-primary rounded-[inherit]">
        <Icon aria-hidden className="size-[45%]" />
      </AvatarFallback>
    </Avatar>
  );
}
