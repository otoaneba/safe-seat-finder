export interface safetyLimits {
  rearFacingWeightMaxLbs?: number;
  rearFacingHeightMaxInches?: number;
  forwardFacingHarnessWeightMaxLbs?: number;
  forwardFacingHarnessHeightMaxInches?: number;
  boosterWeightMaxLbs?: number;
}

export type StarRating = 1 | 2 | 3 | 4 | 5;

export interface EaseOfUseRatings {
  overall: StarRating;
  securingChild: StarRating;
  vehicleInstallation: StarRating;
  instructions: StarRating;
}

export type SeatCategory = 'infant' | 'convertible' | 'all-in-one' | 'booster';

export interface CarSeat {
  id: string;
  name: string;
  brand: 'Graco' | 'Chicco' | 'Britax' | 'Evenflo' | 'Nuna' | 'Cybex' | 'Clek' | 'Cosco';
  price: number;
  model: string;
  category: SeatCategory;
  nhtsaRatings: EaseOfUseRatings;
  limits: safetyLimits;
  dimensions: {
    weightLbs: number
    widthInches: number
    depthInches: number
    heightInches: number;
  }
  features: {
    rotating360: boolean;
    slimFit3Across: boolean;
    sensorSafe?: boolean;
    machineWashableFabric: boolean;
  };
 }