export interface AuthUser {
  name: string;
  email: string;
  role: UserRole;
  merchantId?: string;
  tourOperatorId?: string;
  moneyExchangeId?: string;
}

export type UserRole = 'super_admin' | 'merchant' | 'tour_operator' | 'money_exchange';

export type SubscriptionPlanTier = 'Starter' | 'Professional' | 'Enterprise';

export type TourOperatorPlanTier = '6-Month Package' | '1-Year Package';

export type PaymentStatus = 'Paid' | 'Due' | 'Overdue' | 'Pending';

export interface SubscriptionPlan {
  id: string;
  name: SubscriptionPlanTier;
  pricePerMonth: number;
  maxStores: number;
  maxBranches: number;
  maxFlyers: number;
  features: string[];
}

export interface Merchant {
  id: string;
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  secondaryPhone?: string;
  licenseNumber?: string;
  licenseDocument?: string;
  currency?: string;
  country?: string;
  logo: string;
  status: 'active' | 'inactive' | 'suspended';
  subscriptionPlan: SubscriptionPlanTier;
  subscriptionStart: string; // YYYY-MM-DD
  subscriptionEnd: string;   // YYYY-MM-DD
  paidAmount: number;
  dueAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentRecord['paymentMethod'];
  createdAt: string;
  username?: string;
  password?: string;
  locationUrl?: string;
}

export interface Store {
  id: string;
  merchantId: string;
  name: string;
  logo: string;
  category: string;
  description: string;
  status: 'active' | 'inactive' | 'pending_approval' | 'rejected';
  approvalStatus?: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  requestedAt?: string;
  createdAt: string;
  country?: string;
  subscriptionPlan?: SubscriptionPlanTier;
  planPrice?: number;
  subscriptionStart?: string;
  subscriptionEnd?: string;
  paymentMethod?: PaymentRecord['paymentMethod'];
  paymentReference?: string;
  paymentReceipt?: string;
  paymentReceiptName?: string;
  paymentNotes?: string;
  locationUrl?: string;
}

export interface Branch {
  id: string;
  storeId: string;
  merchantId: string;
  name: string;
  category?: string;
  address: string;
  city: string;
  phone: string;
  managerName: string;
  operatingHours: string;
  status: 'active' | 'inactive' | 'pending_approval' | 'rejected';
  approvalStatus?: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  requestedAt?: string;
}

export interface Category {
  id: string;
  merchantId: string;
  name: string;
  icon: string;
  description: string;
  color?: string;
}

export interface Flyer {
  id: string;
  merchantId: string;
  storeId: string;
  branchIds: string[]; // Can be assigned to specific or all branches
  title: string;
  image: string;
  images?: string[];
  categoryId: string;
  offerDetails: string;
  discountPercentage: number;
  couponCode?: string;
  startDate: string;
  expiryDate: string;
  status: 'published' | 'draft' | 'deactivated' | 'expired';
  viewsCount: number;
  sharesCount: number;
  createdAt: string;
}

export interface OfferBanner {
  id: string;
  merchantId: string;
  storeId: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  targetFlyerId?: string;
  priority: number;
  status: 'active' | 'inactive';
  startDate: string;
  expiryDate: string;
}

export interface SaleItem {
  id: string;
  storeId: string;
  merchantId: string;
  name: string;
  oldPrice: number;
  newPrice: number;
  kind: 'flash' | 'clearance';
  endsAt: string;
  imageUrl: string;
  status: 'active' | 'inactive';
}

export interface Coupon {
  id: string;
  merchantId: string;
  code: string;
  title: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minPurchaseAmount: number;
  maxDiscountAmount?: number;
  validFrom: string;
  validUntil: string;
  usageLimit: number;
  timesUsed: number;
  branchIds: string[];
  status: 'active' | 'expired' | 'disabled';
}

export interface PaymentRecord {
  id: string;
  merchantId: string;
  merchantName: string;
  branchId?: string;
  branchName?: string;
  amount: number;
  paymentDate: string;
  paymentMethod: 'Bank Transfer' | 'Credit Card' | 'Stripe' | 'Cash' | 'PayPal';
  invoiceNumber: string;
  status: 'Completed' | 'Pending' | 'Failed';
  notes?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'info' | 'warning' | 'success' | 'alert';
  read: boolean;
  roleTarget: UserRole;
  merchantId?: string;
}

export interface ConcernReport {
  id: string;
  merchantId: string;
  merchantName: string;
  branchId: string;
  branchName: string;
  title: string;
  description: string;
  reportedDate: string;
  category: 'Billing' | 'Technical' | 'Integration' | 'Other' | 'Contact Us';
  status: 'Open' | 'In Progress' | 'Resolved';
  priority: 'Low' | 'Medium' | 'High';
}

export interface PlatformSettings {
  appName: string;
  currencySymbol: string;
  currencyCode?: string;
  currencyCountry?: string;
  autoDetectCurrency?: boolean;
  taxPercentage: number;
  supportEmail: string;
  allowMerchantSelfRegistration: boolean;
  autoExpiryNotifications: boolean;
}

export interface TourOperator {
  id: string;
  operatorName: string;
  contactName: string;
  email: string;
  phone: string;
  city?: string;
  username?: string;
  password?: string;
  status: 'active' | 'inactive' | 'pending_approval' | 'rejected';
  approvalStatus: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
  subscriptionPlan?: TourOperatorPlanTier;
  subscriptionStart?: string;
  subscriptionEnd?: string;
  paidAmount?: number;
  dueAmount?: number;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentRecord['paymentMethod'];
  currency?: string;
}

export interface TourItineraryStop {
  stop_number: number;
  location_name: string;
  duration: string;
  description: string;
  admission?: string;
  meal?: string;
  type?: string;
}

export interface TourItinerary {
  tour_title?: string;
  total_duration?: string;
  starting_point?: string;
  itinerary_stops: TourItineraryStop[];
  return_point?: string;
  included: string[];
  not_included: string[];
}

export interface TourPackage {
  id: string;
  operatorId?: string;
  operatorName: string;
  title: string;
  city: string;
  duration: string;
  image: string;
  pricePerPerson: number;
  currency: string;
  seatsTotal: number;
  status: 'active' | 'inactive';
  createdAt: string;
  itinerary?: TourItinerary;
}

export interface TourBooking {
  id: string;
  tourId?: string;
  tourTitle?: string;
  operatorId?: string;
  operatorName?: string;
  userName: string;
  userEmail?: string;
  userPhone?: string;
  seats: number;
  totalPrice: number;
  currency?: string;
  bookingDate?: string;
  status: 'pending' | 'confirmed' | 'completed';
  createdAt?: string;
}

// ==========================================
// MONEY EXCHANGE MODULE TYPES
// ==========================================

export type ExchangeCurrencyCode = 'PKR' | 'INR' | 'BDT' | 'PHP' | 'LKR' | 'NPR';

export type ExchangeSubscriptionCurrency =
  | 'USD'
  | 'QAR'
  | 'PKR'
  | 'INR'
  | 'BDT'
  | 'PHP'
  | 'LKR'
  | 'NPR'
  | 'SAR'
  | 'AED'
  | 'OMR'
  | 'BHD'
  | 'KWD';

export interface CustomExchangeCurrency {
  code: string; // e.g. 'USD', 'EGP', 'SAR'
  name: string; // e.g. 'US Dollar'
  country: string; // e.g. 'United States'
  flag: string; // e.g. '🇺🇸'
  sample?: string;
}

export interface ExchangeCurrencyRates {
  PKR: number;
  INR: number;
  BDT: number;
  PHP: number;
  LKR: number;
  NPR: number;
  [customCode: string]: number;
}

export type MoneyExchangePlanType = 'monthly' | 'six_month' | 'yearly' | 'trial' | 'none';

export type BusinessDayName =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface DayBusinessHours {
  day: BusinessDayName;
  open: string; // HH:mm 24h format, e.g. '09:00'
  close: string; // HH:mm 24h format, e.g. '22:00'
  closed: boolean;
}

export interface MoneyExchange {
  id: string;
  name: string;
  logo?: string;
  crNumber: string;
  contactPerson: string;
  whatsapp: string;
  email: string;
  password?: string;
  mainOfficeLocation: string;
  officeType?: 'Main Office' | 'Branch';
  enabled: boolean;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  verified: boolean;
  createdAt: string;
  updatedAt: string;
  // Subscription fields
  subscriptionPlan: MoneyExchangePlanType;
  subscriptionStart?: string; // YYYY-MM-DD
  subscriptionEnd?: string;   // YYYY-MM-DD
  subscriptionPaymentStatus: 'paid' | 'unpaid' | 'trial';
  manualOverrideEnabled?: boolean; // Super Admin manual override to keep live even if expired
  renewalRequestedAt?: string;
  businessHours?: DayBusinessHours[];
}

export interface MoneyExchangeBranch {
  id: string;
  exchangeId: string;
  name: string;
  location: string;
  mapsLink?: string;
  timing?: string;
  contactPerson: string;
  whatsapp: string;
  email?: string;
  type: 'Main Office' | 'Branch';
  enabled: boolean;
  businessHours?: DayBusinessHours[];
  createdAt: string;
  updatedAt: string;
}

export interface MoneyExchangeRatePost {
  id: string;
  exchangeId: string;
  date: string; // YYYY-MM-DD
  branchId: string; // 'all' or specific branch ID
  rates: ExchangeCurrencyRates;
  fee: number;
  note: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MoneyExchangeSubscriptionSettings {
  subscriptionRequired: boolean;
  monthlyPriceQar: number; // Default QAR 500 (USD 137.3626 @ 3.64 peg)
  yearlyPriceQar: number | null; // Default QAR 6000 (USD 1,648.3512 = 12 x monthly)
  defaultTrialDays: number;
  conversionRatesFromQar: Record<ExchangeSubscriptionCurrency, number>;
  customCurrencies?: CustomExchangeCurrency[];
  updatedAt: string;
}

export interface PublishedExchangeBranchRate {
  branchId: string;
  branchName: string;
  type: 'Main Office' | 'Branch';
  location: string;
  mapsLink?: string;
  timing?: string;
  whatsapp: string;
  rates: ExchangeCurrencyRates;
  fee: number;
  note: string;
}

export interface PublishedExchangeRateItem {
  id: string;
  name: string;
  logo?: string;
  branches: number;
  verified: boolean;
  fee: number;
  note: string;
  whatsapp: string;
  email: string;
  crNumber: string;
  contactPerson: string;
  mainOfficeLocation: string;
  businessHours?: DayBusinessHours[];
  isOpenNow?: boolean;
  openStatusLabel?: string;
  updatedAt: string;
  rates: ExchangeCurrencyRates;
  branchRates: PublishedExchangeBranchRate[];
}

export interface MoneyExchangeDailyMetric {
  id: string;
  exchangeId: string;
  branchId: string; // specific branch ID or 'all'
  date: string; // YYYY-MM-DD
  rateViews: number;
  whatsappClicks: number;
  locationClicks: number;
  updatedAt?: string;
}

