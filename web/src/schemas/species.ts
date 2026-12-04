export interface SpeciesSummary {
  id: string;
  name: string;
  /** Two pets of this species may share a kennel (dogs). */
  canShareKennel: boolean;
}

export interface Species extends SpeciesSummary {
  petsCount: number;
}

export interface SpeciesPayload {
  name: string;
}
