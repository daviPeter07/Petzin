'use client';

import { ImageUpIcon, Trash2Icon } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { PetAvatar } from '@/components/pet-avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useRemovePetPhoto, useUploadPetPhoto } from '@/hooks/use-pets';
import { handleApiError } from '@/schemas/base';
import { PET_PHOTO_RULES, type Pet } from '@/schemas/pet';
import { photoProblem } from '../../utils/functions';

export function PetPhoto({ pet }: { pet: Pet }) {
  const input = useRef<HTMLInputElement>(null);
  const uploadPhoto = useUploadPetPhoto();
  const removePhoto = useRemovePetPhoto();
  const [error, setError] = useState<string | null>(null);
  const isBusy = uploadPhoto.isPending || removePhoto.isPending;

  const choose = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const problem = photoProblem(file);
    setError(problem);
    if (problem) return;

    try {
      await uploadPhoto.mutateAsync({ id: pet.id, photo: file });
    } catch (cause) {
      setError(handleApiError(cause));
    }
  };

  const remove = async () => {
    setError(null);
    try {
      await removePhoto.mutateAsync(pet.id);
    } catch (cause) {
      setError(handleApiError(cause));
    }
  };

  return (
    <Card className="gap-4 p-4">
      <div className="relative">
        <PetAvatar
          name={pet.name}
          species={pet.species}
          photoUrl={pet.photoUrl}
          className="aspect-square size-auto w-full rounded-xl"
        />
        {uploadPhoto.isPending && (
          <span className="bg-background/70 absolute inset-0 grid place-items-center rounded-xl text-sm font-medium">
            Enviando…
          </span>
        )}
      </div>

      <input
        ref={input}
        type="file"
        accept={PET_PHOTO_RULES.types.join(',')}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={choose}
      />

      <div className="flex flex-col gap-2">
        <Button
          variant="outline"
          disabled={isBusy}
          onClick={() => input.current?.click()}
        >
          <ImageUpIcon />
          {pet.photoUrl ? 'Trocar foto' : 'Enviar foto'}
        </Button>
        {pet.photoUrl && (
          <Button
            variant="ghost"
            className="text-muted-foreground hover:text-destructive"
            disabled={isBusy}
            onClick={remove}
          >
            <Trash2Icon />
            Remover foto
          </Button>
        )}
      </div>

      {error ? (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      ) : (
        <p className="text-muted-foreground text-xs">
          JPG, PNG ou WebP, até 5 MB.
        </p>
      )}
    </Card>
  );
}
