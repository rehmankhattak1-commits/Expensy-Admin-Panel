import {
  Merchant,
  Store,
  Branch,
  Category,
  Flyer,
  OfferBanner,
  Coupon,
  PaymentRecord,
  SubscriptionPlan,
  PlatformSettings,
  AppNotification,
  ConcernReport
} from '../types';

export const INITIAL_PLANS: SubscriptionPlan[] = [
  {
    id: 'plan_starter',
    name: 'Starter',
    pricePerMonth: 49,
    maxStores: 1,
    maxBranches: 3,
    maxFlyers: 10,
    features: ['Basic Store Management', 'Up to 3 Branches', '10 Active Flyers', 'Email Support']
  },
  {
    id: 'plan_pro',
    name: 'Professional',
    pricePerMonth: 129,
    maxStores: 3,
    maxBranches: 10,
    maxFlyers: 35,
    features: ['Up to 3 Stores', 'Up to 10 Branches', '35 Active Flyers', 'Custom Coupon Engine', 'Priority Support']
  },
  {
    id: 'plan_enterprise',
    name: 'Enterprise',
    pricePerMonth: 299,
    maxStores: 10,
    maxBranches: 50,
    maxFlyers: 150,
    features: ['Unlimited Stores', 'Up to 50 Branches', '150 Active Flyers', 'Offer Banner Priority', 'Dedicated Account Manager']
  }
];

export const INITIAL_MERCHANTS: Merchant[] = [
  {
    id: 'mer_1',
    businessName: 'HyperStar Retail Group',
    ownerName: 'Tariq Al-Mansoor',
    email: 'tariq@hyperstar.com',
    phone: '+971 50 123 4567',
    logo: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=200&q=80',
    status: 'active',
    subscriptionPlan: 'Enterprise',
    subscriptionStart: '2026-01-01',
    subscriptionEnd: '2026-12-31',
    paidAmount: 3588,
    dueAmount: 0,
    paymentStatus: 'Paid',
    country: 'United Arab Emirates',
    createdAt: '2025-11-15',
    username: 'hyperstar',
    password: 'merchant123'
  },
  {
    id: 'mer_2',
    businessName: 'Urban Style Outfits',
    ownerName: 'Sarah Jenkins',
    email: 'sarah@urbanstyle.com',
    phone: '+1 415 892 3311',
    logo: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=200&q=80',
    status: 'active',
    subscriptionPlan: 'Professional',
    subscriptionStart: '2026-02-01',
    subscriptionEnd: '2026-08-31',
    paidAmount: 774,
    dueAmount: 129,
    paymentStatus: 'Due',
    country: 'United States',
    createdAt: '2026-01-10',
    username: 'urbanstyle',
    password: 'merchant123'
  },
  {
    id: 'mer_3',
    businessName: 'FreshBites Organics',
    ownerName: 'Marco Rossi',
    email: 'marco@freshbites.io',
    phone: '+44 20 7946 0912',
    logo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=200&q=80',
    status: 'active',
    subscriptionPlan: 'Starter',
    subscriptionStart: '2026-03-01',
    subscriptionEnd: '2026-09-01',
    paidAmount: 147,
    dueAmount: 98,
    paymentStatus: 'Overdue',
    country: 'United Kingdom',
    createdAt: '2026-02-20',
    username: 'freshbites',
    password: 'merchant123'
  }
];

export const INITIAL_STORES: Store[] = [
  {
    id: 'st_1',
    merchantId: 'mer_1',
    name: 'HyperStar Supermarket',
    logo: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=200&q=80',
    category: 'Hypermarket & Grocery',
    description: 'Premier hypermarket offering fresh produce, daily essentials, and household electronics.',
    status: 'active',
    createdAt: '2025-11-20',
    country: 'United Arab Emirates'
  },
  {
    id: 'st_2',
    merchantId: 'mer_1',
    name: 'HyperStar TechZone',
    logo: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=200&q=80',
    category: 'Consumer Electronics',
    description: 'Your destination for latest smartphones, laptops, audio gadgets, and smart home tech.',
    status: 'active',
    createdAt: '2025-12-05',
    country: 'United Arab Emirates'
  },
  {
    id: 'st_3',
    merchantId: 'mer_2',
    name: 'Urban Style Flagship',
    logo: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=200&q=80',
    category: 'Fashion & Apparel',
    description: 'Contemporary streetwear, formal fashion, and seasonal accessory collections.',
    status: 'active',
    createdAt: '2026-01-12',
    country: 'United States'
  },
  {
    id: 'st_4',
    merchantId: 'mer_3',
    name: 'FreshBites Farmers Market',
    logo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=200&q=80',
    category: 'Organic Groceries',
    description: '100% organic farm-fresh veggies, artisan bakery items, and cold-pressed juices.',
    status: 'active',
    createdAt: '2026-02-22',
    country: 'United Kingdom'
  }
];

export const INITIAL_BRANCHES: Branch[] = [
  {
    id: 'br_1',
    storeId: 'st_1',
    merchantId: 'mer_1',
    name: 'Downtown Mall Mega Branch',
    address: 'Grand Central Plaza, Floor G',
    city: 'Dubai',
    phone: '+971 4 333 1122',
    managerName: 'Ahmed Raza',
    operatingHours: '08:00 AM - 11:00 PM Daily',
    status: 'active'
  },
  {
    id: 'br_2',
    storeId: 'st_1',
    merchantId: 'mer_1',
    name: 'Marina Walk Branch',
    address: 'Building 4, Marina Promenade',
    city: 'Dubai',
    phone: '+971 4 444 8899',
    managerName: 'Zainab Qasim',
    operatingHours: '08:00 AM - Midnight',
    status: 'active'
  },
  {
    id: 'br_3',
    storeId: 'st_2',
    merchantId: 'mer_1',
    name: 'Mall of the Emirates Tech Hub',
    address: 'Level 2, Electronics Gallery',
    city: 'Dubai',
    phone: '+971 4 555 9900',
    managerName: 'Vikram Sethi',
    operatingHours: '10:00 AM - 10:00 PM',
    status: 'active'
  },
  {
    id: 'br_4',
    storeId: 'st_3',
    merchantId: 'mer_2',
    name: 'SoHo Fashion Boutique',
    address: '450 Spring Street',
    city: 'New York',
    phone: '+1 212 555 0192',
    managerName: 'Chloe Bennett',
    operatingHours: '10:00 AM - 08:00 PM',
    status: 'active'
  },
  {
    id: 'br_5',
    storeId: 'st_4',
    merchantId: 'mer_3',
    name: 'Covent Garden Green Hub',
    address: '12 Floral Street',
    city: 'London',
    phone: '+44 20 7946 0111',
    managerName: 'Liam O’Connor',
    operatingHours: '07:30 AM - 08:00 PM',
    status: 'active'
  },
  {
    id: 'br_6',
    storeId: 'st_1',
    merchantId: 'mer_1',
    name: 'Jumeirah Beach Outlet',
    address: 'Jumeirah Beach Road, Villa 45',
    city: 'Dubai',
    phone: '+971 4 399 2211',
    managerName: 'Kareem Al-Hassan',
    operatingHours: '08:00 AM - 10:00 PM',
    status: 'pending_approval',
    approvalStatus: 'pending',
    requestedAt: '2026-08-20'
  }
];

export const GLOBAL_DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat_consumer_electronics',
    merchantId: 'global',
    name: 'Consumer Electronics',
    icon: 'Smartphone',
    color: 'indigo',
    description: 'Smartphones, laptops, audio, wearables, and personal electronics'
  },
  {
    id: 'cat_home_appliances',
    merchantId: 'global',
    name: 'Home Appliances',
    icon: 'Tv',
    color: 'blue',
    description: 'TVs, refrigerators, washing machines, air conditioners, and small appliances'
  },
  {
    id: 'cat_apparel_fashion',
    merchantId: 'global',
    name: 'Apparel & Fashion',
    icon: 'Shirt',
    color: 'rose',
    description: 'Men, women, and kids clothing, seasonal wear, and fashion collections'
  },
  {
    id: 'cat_footwear_accessories',
    merchantId: 'global',
    name: 'Footwear & Accessories',
    icon: 'Footprints',
    color: 'purple',
    description: 'Shoes, sneakers, sandals, bags, belts, watches, and jewelry'
  },
  {
    id: 'cat_beauty_personal_care',
    merchantId: 'global',
    name: 'Beauty & Personal Care',
    icon: 'Sparkles',
    color: 'rose',
    description: 'Skincare, cosmetics, fragrances, haircare, and grooming essentials'
  },
  {
    id: 'cat_health_medical',
    merchantId: 'global',
    name: 'Health & Medical',
    icon: 'HeartPulse',
    color: 'emerald',
    description: 'Pharmacy items, vitamins, supplements, wellness, and medical supplies'
  },
  {
    id: 'cat_food_beverages_grocery',
    merchantId: 'global',
    name: 'Food, Beverages & Grocery',
    icon: 'ShoppingBag',
    color: 'amber',
    description: 'Daily groceries, fresh produce, pantry staples, snacks, and drinks'
  },
  {
    id: 'cat_home_kitchen_furniture',
    merchantId: 'global',
    name: 'Home, Kitchen & Furniture',
    icon: 'Home',
    color: 'cyan',
    description: 'Cookware, dining essentials, home decor, bedding, and furniture'
  },
  {
    id: 'cat_construction_hardware',
    merchantId: 'global',
    name: 'Construction & Hardware',
    icon: 'Hammer',
    color: 'orange',
    description: 'Power tools, building materials, electrical fittings, and hardware supplies'
  },
  {
    id: 'cat_automotive_parts',
    merchantId: 'global',
    name: 'Automotive & Parts',
    icon: 'Car',
    color: 'blue',
    description: 'Car accessories, spare parts, tires, oils, and maintenance gear'
  },
  {
    id: 'cat_packaging_printing',
    merchantId: 'global',
    name: 'Packaging & Printing',
    icon: 'Package',
    color: 'indigo',
    description: 'Boxes, labels, bags, commercial printing, and shipping supplies'
  },
  {
    id: 'cat_sports_toys_hobbies',
    merchantId: 'global',
    name: 'Sports, Toys & Hobbies',
    icon: 'Trophy',
    color: 'emerald',
    description: 'Fitness equipment, outdoor gear, kids toys, games, and hobby kits'
  },
  {
    id: 'cat_agriculture_pets',
    merchantId: 'global',
    name: 'Agriculture & Pets',
    icon: 'Sprout',
    color: 'emerald',
    description: 'Garden supplies, farming essentials, seeds, pet food, and pet care'
  },
  {
    id: 'cat_industrial_machinery',
    merchantId: 'global',
    name: 'Industrial & Machinery',
    icon: 'Factory',
    color: 'orange',
    description: 'Heavy equipment, factory tools, motors, safety gear, and industrial supplies'
  }
];

export const INITIAL_CATEGORIES: Category[] = [
  ...GLOBAL_DEFAULT_CATEGORIES
];

export const INITIAL_FLYERS: Flyer[] = [
  {
    id: 'fly_1',
    merchantId: 'mer_1',
    storeId: 'st_1',
    branchIds: ['br_1', 'br_2'],
    title: 'Super Weekend Madness Sale - Up to 50% Off Groceries',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    categoryId: 'cat_1',
    offerDetails: 'Buy 1 Get 1 Free on selected olive oils, organic rice, dairy packs, and fresh meat cuts. Extra 10% discount with store card.',
    discountPercentage: 50,
    couponCode: '',
    startDate: '2026-08-10',
    expiryDate: '2026-08-25',
    status: 'published',
    viewsCount: 1420,
    sharesCount: 310,
    createdAt: '2026-08-08'
  },
  {
    id: 'fly_2',
    merchantId: 'mer_1',
    storeId: 'st_2',
    branchIds: ['br_3'],
    title: 'Back-To-School Tech Expo 2026',
    image: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=800&q=80',
    categoryId: 'cat_3',
    offerDetails: 'Flat 25% Off on MacBooks, iPads, and wireless headphones. Free $50 gift card on purchases above $500.',
    discountPercentage: 25,
    couponCode: 'TECHSTUDENT',
    startDate: '2026-08-15',
    expiryDate: '2026-09-05',
    status: 'published',
    viewsCount: 980,
    sharesCount: 205,
    createdAt: '2026-08-12'
  },
  {
    id: 'fly_3',
    merchantId: 'mer_2',
    storeId: 'st_3',
    branchIds: ['br_4'],
    title: 'Urban Chic Summer Clearance Catalog',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80',
    categoryId: 'cat_4',
    offerDetails: 'End-of-season apparel blowout! 40% off linen shirts, summer dresses, and luxury eyewear.',
    discountPercentage: 40,
    couponCode: 'SUMMER40',
    startDate: '2026-08-01',
    expiryDate: '2026-08-30',
    status: 'published',
    viewsCount: 2150,
    sharesCount: 540,
    createdAt: '2026-07-28'
  },
  {
    id: 'fly_4',
    merchantId: 'mer_3',
    storeId: 'st_4',
    branchIds: ['br_5'],
    title: '100% Organic Farm Feast Flyer',
    image: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=800&q=80',
    categoryId: 'cat_5',
    offerDetails: 'Special discount on bio-organic avocados, wild honey, and freshly roasted artisan coffees.',
    discountPercentage: 20,
    couponCode: 'BIOFRESH',
    startDate: '2026-08-12',
    expiryDate: '2026-08-28',
    status: 'published',
    viewsCount: 650,
    sharesCount: 112,
    createdAt: '2026-08-11'
  }
];

export const INITIAL_OFFER_BANNERS: OfferBanner[] = [
  {
    id: 'ob_1',
    merchantId: 'mer_1',
    storeId: 'st_1',
    title: 'Mega Grocery Carnival',
    subtitle: 'Save up to 50% on top 100 household items this week',
    imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80',
    targetFlyerId: 'fly_1',
    priority: 1,
    status: 'active',
    startDate: '2026-08-10',
    expiryDate: '2026-08-25'
  },
  {
    id: 'ob_2',
    merchantId: 'mer_2',
    storeId: 'st_3',
    title: 'Summer Fashion Finale',
    subtitle: 'Exclusive discounts at SoHo Boutique',
    imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80',
    targetFlyerId: 'fly_3',
    priority: 2,
    status: 'active',
    startDate: '2026-08-01',
    expiryDate: '2026-08-30'
  }
];

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'coup_1',
    merchantId: 'mer_1',
    code: 'HYPER25',
    title: '25% Off Fresh Meat & Seafood',
    discountType: 'percentage',
    discountValue: 25,
    minPurchaseAmount: 100,
    maxDiscountAmount: 50,
    validFrom: '2026-08-10',
    validUntil: '2026-08-31',
    usageLimit: 500,
    timesUsed: 142,
    branchIds: ['br_1', 'br_2'],
    status: 'active'
  },
  {
    id: 'coup_2',
    merchantId: 'mer_2',
    code: 'STYLE50OFF',
    title: '$50 Off Orders Over $200',
    discountType: 'fixed',
    discountValue: 50,
    minPurchaseAmount: 200,
    validFrom: '2026-08-01',
    validUntil: '2026-08-30',
    usageLimit: 200,
    timesUsed: 88,
    branchIds: ['br_4'],
    status: 'active'
  }
];

export const INITIAL_PAYMENTS: PaymentRecord[] = [
  {
    id: 'pay_1',
    merchantId: 'mer_1',
    merchantName: 'HyperStar Retail Group',
    amount: 3588,
    paymentDate: '2026-01-01',
    paymentMethod: 'Bank Transfer',
    invoiceNumber: 'INV-2026-001',
    status: 'Completed',
    notes: 'Annual Enterprise Plan Payment'
  },
  {
    id: 'pay_2',
    merchantId: 'mer_2',
    merchantName: 'Urban Style Outfits',
    amount: 774,
    paymentDate: '2026-02-01',
    paymentMethod: 'Credit Card',
    invoiceNumber: 'INV-2026-042',
    status: 'Completed',
    notes: '6-Month Professional Plan Subscription'
  },
  {
    id: 'pay_3',
    merchantId: 'mer_3',
    merchantName: 'FreshBites Organics',
    amount: 147,
    paymentDate: '2026-03-01',
    paymentMethod: 'Stripe',
    invoiceNumber: 'INV-2026-088',
    status: 'Completed',
    notes: 'Starter Plan - Q1 2026'
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif_branch_req_1',
    title: 'New Branch Approval Request',
    message: 'Merchant "HyperStar Retail Group" submitted a new branch "Jumeirah Beach Outlet" in Dubai for review.',
    timestamp: '10 mins ago',
    type: 'warning',
    read: false,
    roleTarget: 'super_admin'
  },
  {
    id: 'notif_1',
    title: 'New Merchant Joined',
    message: 'FreshBites Organics signed up for Starter Plan',
    timestamp: '2 hours ago',
    type: 'info',
    read: false,
    roleTarget: 'super_admin'
  },
  {
    id: 'notif_2',
    title: 'Payment Due Warning',
    message: 'Urban Style Outfits subscription due amount is $129',
    timestamp: '1 day ago',
    type: 'warning',
    read: false,
    roleTarget: 'super_admin'
  },
  {
    id: 'notif_3',
    title: 'Flyer Milestone Reached',
    message: 'Your flyer "Super Weekend Madness Sale" crossed 1,400 views!',
    timestamp: '3 hours ago',
    type: 'success',
    read: false,
    roleTarget: 'merchant',
    merchantId: 'mer_1'
  }
];

export const INITIAL_SETTINGS: PlatformSettings = {
  appName: 'Xamate',
  currencySymbol: '$',
  taxPercentage: 5,
  supportEmail: 'support@xamate.app',
  allowMerchantSelfRegistration: false,
  autoExpiryNotifications: true
};

export const INITIAL_CONCERN_REPORTS: ConcernReport[] = [
  {
    id: 'con_1',
    merchantId: 'mer_1',
    merchantName: 'HyperStar Retail Group',
    branchId: 'br_1',
    branchName: 'Downtown Mall Mega Branch',
    title: 'POS API Sync Delay',
    description: 'Transactions finalized at POS terminal 4 are taking up to 15 minutes to reflect in the active coupon campaign ledger.',
    reportedDate: '2026-08-15',
    category: 'Technical',
    status: 'In Progress',
    priority: 'High'
  },
  {
    id: 'con_2',
    merchantId: 'mer_1',
    merchantName: 'HyperStar Retail Group',
    branchId: 'br_2',
    branchName: 'Marina Walk Branch',
    title: 'Flyer Image Aspect Ratio Distortion',
    description: 'The uploaded PDF flyer is rendering with compressed borders on standard tablet displays inside the venue.',
    reportedDate: '2026-08-16',
    category: 'Other',
    status: 'Open',
    priority: 'Medium'
  },
  {
    id: 'con_3',
    merchantId: 'mer_2',
    merchantName: 'Urban Style Outfits',
    branchId: 'br_4',
    branchName: 'SoHo Boutique Flagship',
    title: 'Billing Inquiry: Double Charge on Q2',
    description: 'We noticed two identical Stripe charges of $129 on July 10. Kindly process a refund or adjust outstanding dues.',
    reportedDate: '2026-08-17',
    category: 'Billing',
    status: 'Open',
    priority: 'High'
  },
  {
    id: 'con_4',
    merchantId: 'mer_3',
    merchantName: 'FreshBites Organics',
    branchId: 'br_5',
    branchName: 'FreshBites Farmers Market - London',
    title: 'Need integration with local loyalty cards',
    description: 'Requested integration with the local co-op loyalty system to pass discount codes seamlessly via the app API.',
    reportedDate: '2026-08-18',
    category: 'Integration',
    status: 'Resolved',
    priority: 'Low'
  }
];
