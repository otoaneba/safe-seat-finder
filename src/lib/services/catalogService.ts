import rawSeats from '../../../data/car_seats.json';
import { carSeatsSchema } from '@/lib/schemas/carSeatSchema';
import { CarSeat, SeatCategory, StarRating } from '@/types/carSeats';

export interface SearchCriteria {
  category?: SeatCategory;
  maxPrice?: number;
  minPrice?: number;
  minOverallRating?: StarRating;
  maxWidthInches?: number;
  rotating360?: boolean;
  slimFit3Across?: boolean;
  sensorSafe?: boolean;
  brand?: CarSeat['brand'];
}

// ---------------------------------------------------------------------------
// In-Memory Index Structures (Built once on module load)
// ---------------------------------------------------------------------------
const seats: CarSeat[] = carSeatsSchema.parse(rawSeats);

// 1. O(1) Primary Key Lookup Map
const idIndex = new Map<string, CarSeat>();

// 2. Inverted Feature/Category Index Sets
const categoryIndex = new Map<SeatCategory, Set<string>>();
const rotating360Set = new Set<string>();
const slimFitSet = new Set<string>();
const sensorSafeSet = new Set<string>();

// Populate indexes once on startup: O(N) cost paid upfront
for (const seat of seats) {
  idIndex.set(seat.id, seat);

  // Index by Category
  if (!categoryIndex.has(seat.category)) {
    categoryIndex.set(seat.category, new Set<string>());
  }
  categoryIndex.get(seat.category)!.add(seat.id);

  // Index by Boolean Features
  if (seat.features.rotating360) rotating360Set.add(seat.id);
  if (seat.features.slimFit3Across) slimFitSet.add(seat.id);
  if (seat.features.sensorSafe) sensorSafeSet.add(seat.id);
}

// ---------------------------------------------------------------------------
// Service Layer Query API
// ---------------------------------------------------------------------------

export const catalogService = {
  /**
   * O(1) Instant lookup by Seat ID
   */
  getById(id: string): CarSeat | undefined {
    return idIndex.get(id);
  },

  /**
   * Returns all seats currently in the catalog
   */
  getAll(): CarSeat[] {
    return seats;
  },

  /**
   * Searches and filters seats based on structured criteria.
   * Leverages pre-computed index sets where applicable to narrow candidates.
   */
  search(criteria: SearchCriteria = {}): CarSeat[] {
    let candidateIds: Set<string> | null = null;

    // Narrow candidates using Category index if requested
    if (criteria.category) {
      const categoryMatches = categoryIndex.get(criteria.category) || new Set<string>();
      candidateIds = new Set(categoryMatches);
    }

    // Intersect candidates with Boolean Feature sets if requested
    if (criteria.rotating360) {
      candidateIds = intersectSets(candidateIds, rotating360Set);
    }

    if (criteria.slimFit3Across) {
      candidateIds = intersectSets(candidateIds, slimFitSet);
    }

    if (criteria.sensorSafe) {
      candidateIds = intersectSets(candidateIds, sensorSafeSet);
    }

    // Resolve candidates or fallback to full list if no set-based filters applied
    const candidateList: CarSeat[] = candidateIds !== null
      ? Array.from(candidateIds).map((id) => idIndex.get(id)!).filter(Boolean)
      : seats;

    // Apply numerical range and rating predicates
    return candidateList.filter((seat) => {
      if (criteria.maxPrice !== undefined && seat.price > criteria.maxPrice) {
        return false;
      }
      if (criteria.minPrice !== undefined && seat.price < criteria.minPrice) {
        return false;
      }
      if (
        criteria.minOverallRating !== undefined &&
        seat.nhtsaRatings.overall < criteria.minOverallRating
      ) {
        return false;
      }
      if (
        criteria.maxWidthInches !== undefined &&
        seat.dimensions.widthInches > criteria.maxWidthInches
      ) {
        return false;
      }
      if (
        criteria.brand !== undefined &&
        seat.brand.toLowerCase() !== criteria.brand.toLowerCase()
      ) {
        return false;
      }

      return true;
    });
  },

  /**
   * Returns car seats that can safely fit a child based on current measurements
   * and can support staying in Rear-Facing mode.
   */
  findRearFacingCandidates(weightLbs: number, heightInches: number): CarSeat[] {
    return seats.filter((seat) => {
      const limits = seat.limits;
      if (!limits.rearFacingWeightMaxLbs || !limits.rearFacingHeightMaxInches) {
        return false;
      }
      return (
        weightLbs <= limits.rearFacingWeightMaxLbs &&
        heightInches <= limits.rearFacingHeightMaxInches
      );
    });
  },
};

// Helper: In-memory set intersection
function intersectSets(current: Set<string> | null, target: Set<string>): Set<string> {
  if (current === null) {
    return new Set(target);
  }
  const result = new Set<string>();
  for (const id of current) {
    if (target.has(id)) {
      result.add(id);
    }
  }
  return result;
}
