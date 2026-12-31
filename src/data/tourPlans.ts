import { TourOperatorPlanTier } from '../types';

export interface TourOperatorPlan {
  id: string;
  name: TourOperatorPlanTier;
  durationMonths: 6 | 12;
  durationLabel: string;
  price: number;
  popular?: boolean;
  features: string[];
}

export const TOUR_OPERATOR_PLANS: TourOperatorPlan[] = [
  {
    id: 'top_plan_6month',
    name: '6-Month Package',
    durationMonths: 6,
    durationLabel: '6 Months',
    price: 149,
    features: [
      '6 Months Active Access',
      'List & Manage Tour Packages',
      'Tour Itinerary Builder Included',
      'Manage Tour Bookings',
    ],
  },
  {
    id: 'top_plan_1year',
    name: '1-Year Package',
    durationMonths: 12,
    durationLabel: '1 Year',
    price: 249,
    popular: true,
    features: [
      '12 Months Active Access',
      'List & Manage Tour Packages',
      'Tour Itinerary Builder Included',
      'Priority Listing & Bookings',
    ],
  },
];

export const getTourPlanByTier = (tier?: TourOperatorPlanTier): TourOperatorPlan => {
  return TOUR_OPERATOR_PLANS.find(p => p.name === tier) || TOUR_OPERATOR_PLANS[0];
};

export const addMonthsToDate = (startDate: string, months: number): string => {
  const parts = startDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(n => !Number.isFinite(n))) {
    const fallback = new Date();
    fallback.setMonth(fallback.getMonth() + months);
    return fallback.toISOString().split('T')[0];
  }
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  date.setUTCMonth(date.getUTCMonth() + months);
  return date.toISOString().split('T')[0];
};
