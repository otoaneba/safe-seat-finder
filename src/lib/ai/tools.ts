import { tool } from 'ai';
import { z } from 'zod';
import {
  catalogService,
  type SearchCriteria,
} from '@/lib/services/catalogService';
import {
  searchableFeatureSchema,
  seatCategorySchema,
  starRatingSchema,
} from '@/lib/schemas/carSeatSchema';

const searchCarSeatsInputSchema = z.object({
  category: seatCategorySchema.optional(),
  maxPrice: z.number().optional(),
  maxWidthInches: z.number().optional(),
  features: z.array(searchableFeatureSchema).optional(),
  minNhtsaRating: starRatingSchema.optional(),
});

export type SearchCarSeatsInput = z.infer<typeof searchCarSeatsInputSchema>;

export function mapSearchCarSeatsInputToCriteria(
  input: SearchCarSeatsInput,
): SearchCriteria {
  const criteria: SearchCriteria = {};

  if (input.category !== undefined) {
    criteria.category = input.category;
  }
  if (input.maxPrice !== undefined) {
    criteria.maxPrice = input.maxPrice;
  }
  if (input.maxWidthInches !== undefined) {
    criteria.maxWidthInches = input.maxWidthInches;
  }
  if (input.minNhtsaRating !== undefined) {
    criteria.minOverallRating = input.minNhtsaRating;
  }

  if (input.features?.length) {
    const featureSet = new Set(input.features);
    if (featureSet.has('rotating360')) criteria.rotating360 = true;
    if (featureSet.has('slimFit3Across')) criteria.slimFit3Across = true;
    if (featureSet.has('sensorSafe')) criteria.sensorSafe = true;
  }

  return criteria;
}

export const searchCarSeatsTool = tool({
  description:
    'Search the NHTSA-rated car seat catalog by category, price, width, features, and minimum overall ease-of-use rating.',
  inputSchema: searchCarSeatsInputSchema,
  execute: async (input) => {
    const criteria = mapSearchCarSeatsInputToCriteria(input);
    return catalogService.search(criteria);
  },
});

export const carSeatTools = {
  search_car_seats: searchCarSeatsTool,
};
