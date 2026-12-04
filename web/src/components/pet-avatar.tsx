import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { SpeciesIcon } from '@/components/species-icon';
import { cn } from '@/lib/utils';

type PetAvatarProps = {
  name: string;
  species: { name: string };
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
  return (
    <Avatar className={cn('size-9 after:rounded-[inherit]', className)}>
      {photoUrl && (
        <AvatarImage
          src={photoUrl}
          alt={`Foto de ${name}`}
          className="rounded-[inherit]"
        />
      )}
      <AvatarFallback className="bg-tertiary/15 text-tertiary rounded-[inherit]">
        <SpeciesIcon name={species.name} aria-hidden className="size-[45%]" />
      </AvatarFallback>
    </Avatar>
  );
}
