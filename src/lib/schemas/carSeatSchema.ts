import { z } from 'zod';

export const starRatingSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

export const seatCategorySchema = z.enum([
  'infant',
  'convertible',
  'all-in-one',
  'booster',
]);

export const carSeatBrandSchema = z.enum([
  'Graco',
  'Chicco',
  'Britax',
  'Evenflo',
  'Nuna',
  'Cybex',
  'Clek',
  'Cosco',
]);

export const safetyLimitsSchema = z.object({
  rearFacingWeightMaxLbs: z.number().optional(),
  rearFacingHeightMaxInches: z.number().optional(),
  forwardFacingHarnessWeightMaxLbs: z.number().optional(),
  forwardFacingHarnessHeightMaxInches: z.number().optional(),
  boosterWeightMaxLbs: z.number().optional(),
});

export const carSeatSchema = z.object({
  id: z.string(),
  name: z.string(),
  brand: carSeatBrandSchema,
  price: z.number(),
  model: z.string(),
  category: seatCategorySchema,
  nhtsaRatings: z.object({
    overall: starRatingSchema,
    securingChild: starRatingSchema,
    vehicleInstallation: starRatingSchema,
    instructions: starRatingSchema,
  }),
  limits: safetyLimitsSchema,
  dimensions: z.object({
    weightLbs: z.number(),
    widthInches: z.number(),
    depthInches: z.number(),
    heightInches: z.number(),
  }),
  features: z.object({
    rotating360: z.boolean(),
    slimFit3Across: z.boolean(),
    sensorSafe: z.boolean().optional(),
    machineWashableFabric: z.boolean(),
  }),
});

export const carSeatsSchema = z.array(carSeatSchema);

export const searchableFeatureSchema = z.enum([
  'rotating360',
  'slimFit3Across',
  'sensorSafe',
]);
