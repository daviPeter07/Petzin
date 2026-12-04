export type SpeciesSummary = {
  id: string;
  name: string;
  /** Two pets of this species may share a kennel (dogs). */
  canShareKennel: boolean;
};

export type SpeciesResponse = SpeciesSummary & { petsCount: number };
