import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Merchant, SubscriptionPlanTier, SubscriptionPlan, PaymentStatus } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { formatMoney } from '../../utils/geoCurrency';
import {
  CreditCard,
  HelpCircle,
  Settings,
  ShieldCheck,
  Check,
  Store,
  ChevronRight,
  ClipboardList,
  Shield,
  BarChart2,
  Headphones,
  Clock,
  Edit3,
  X,
  Globe,
  Users,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Plus,
  Search,
  DollarSign,
  Download,
  FileText,
  Calendar
} from 'lucide-react';

// Define structure for User packages
interface UserSubscriptionPackage {
  id: string;
  name: string;
  pricePerMonth: number;
  maxSavedFlyers: number | 'Unlimited';
  features: string[];
}

// Define structure for User subscribers
interface UserSubscriber {
  id: string;
  name: string;
  email: string;
  plan: string;
  packageType: '1-Year Package' | '6-Month Package';
  country: string;
  joinedDate: string;
  expiryDate: string;
  paidAmount: number;
  paymentStatus: PaymentStatus;
  phone: string;
}

export const SubscriptionsManager: React.FC = () => {
  const { 
    plans, 
    merchants, 
    updateSubscriptionPlan, 
    updateSubscriptionPackage, 
    updateMerchant, 
    settings,
    addToast 
  } = useApp();

  // Active module tab: 'supermarket', 'user', or 'reports'
  const [activeTab, setActiveTab] = useState<'supermarket' | 'user' | 'reports'>('supermarket');

  // Supermarket management states
  const [selectedMerchant, setSelectedMerchant] = useState<Merchant | null>(null);
  const [filterTierForMerchants, setFilterTierForMerchants] = useState<string | null>(null);
  const [merchantStatusFilter, setMerchantStatusFilter] = useState<string>('all');
  const [merchantSearch, setMerchantSearch] = useState<string>('');
  const [newTier, setNewTier] = useState<SubscriptionPlanTier>('Professional');
  const [newEndDate, setNewEndDate] = useState<string>('2027-12-31');
  const [selectedPackageToEdit, setSelectedPackageToEdit] = useState<SubscriptionPlan | null>(null);

  // Package edit form states
  const [editPackagePrice, setEditPackagePrice] = useState<number>(0);
  const [editPackageStores, setEditPackageStores] = useState<number>(0);
  const [editPackageBranches, setEditPackageBranches] = useState<number>(0);
  const [editPackageFlyers, setEditPackageFlyers] = useState<number>(0);
  const [editPackageFeatures, setEditPackageFeatures] = useState<string>('');

  // User subscription management state (in-memory persistent mockup)
  const [userPackages, setUserPackages] = useState<UserSubscriptionPackage[]>([
    {
      id: 'uplan_1year',
      name: '1-Year Package',
      pricePerMonth: 5.99,
      maxSavedFlyers: 'Unlimited',
      features: ['1 Year Access Duration', 'Unlimited Saved Flyers', 'Priority Deals & Alerts', 'Ad-Free Browsing', 'Family Sharing Included']
    },
    {
      id: 'uplan_6month',
      name: '6-Month Package',
      pricePerMonth: 5.99,
      maxSavedFlyers: 'Unlimited',
      features: ['6 Month Access Duration', 'Unlimited Saved Flyers', 'Standard Deals & Alerts', 'Ad-Free Browsing']
    }
  ]);

  const [userSubscribers, setUserSubscribers] = useState<UserSubscriber[]>([
    {
      id: 'usub_1',
      name: 'Emily Watson',
      email: 'emily.watson@gmail.com',
      plan: '1-Year Package',
      packageType: '1-Year Package',
      country: 'United States',
      joinedDate: '2026-01-15',
      expiryDate: '2026-12-15',
      paidAmount: 71.88,
      paymentStatus: 'Paid',
      phone: '+1 202 555 0144'
    },
    {
      id: 'usub_2',
      name: 'Kaito Tanaka',
      email: 'kaito.tanaka@yahoo.co.jp',
      plan: '6-Month Package',
      packageType: '6-Month Package',
      country: 'Japan',
      joinedDate: '2026-05-20',
      expiryDate: '2026-11-20',
      paidAmount: 71.94,
      paymentStatus: 'Paid',
      phone: '+81 90 1234 5678'
    },
    {
      id: 'usub_3',
      name: 'Lucas Silva',
      email: 'lucas.silva@hotmail.com',
      plan: '6-Month Package',
      packageType: '6-Month Package',
      country: 'Brazil',
      joinedDate: '2026-04-10',
      expiryDate: '2026-10-10',
      paidAmount: 35.94,
      paymentStatus: 'Paid',
      phone: '+55 11 98765-4321'
    },
    {
      id: 'usub_4',
      name: 'Chloe Laurent',
      email: 'chloe.laurent@gmail.com',
      plan: '1-Year Package',
      packageType: '1-Year Package',
      country: 'France',
      joinedDate: '2026-01-05',
      expiryDate: '2027-01-05',
      paidAmount: 143.88,
      paymentStatus: 'Paid',
      phone: '+33 6 5555 0199'
    },
    {
      id: 'usub_5',
      name: 'Amir Hassan',
      email: 'amir.hassan@outlook.com',
      plan: '6-Month Package',
      packageType: '6-Month Package',
      country: 'United Arab Emirates',
      joinedDate: '2026-07-30',
      expiryDate: '2027-01-30',
      paidAmount: 35.94,
      paymentStatus: 'Paid',
      phone: '+971 50 999 8811'
    },
    {
      id: 'usub_6',
      name: 'Abdulrahman Al-Thani',
      email: 'abdulrahman@qatar.qa',
      plan: '1-Year Package',
      packageType: '1-Year Package',
      country: 'Qatar',
      joinedDate: '2026-03-12',
      expiryDate: '2027-03-12',
      paidAmount: 143.88,
      paymentStatus: 'Paid',
      phone: '+974 4444 5555'
    },
    {
      id: 'usub_7',
      name: 'Fahad Al-Saud',
      email: 'fahad@ksa.sa',
      plan: '6-Month Package',
      packageType: '6-Month Package',
      country: 'Saudi Arabia',
      joinedDate: '2026-02-18',
      expiryDate: '2026-08-18',
      paidAmount: 35.94,
      paymentStatus: 'Paid',
      phone: '+966 11 222 3344'
    },
    {
      id: 'usub_8',
      name: 'Aisha Al-Balushi',
      email: 'aisha@oman.om',
      plan: '1-Year Package',
      packageType: '1-Year Package',
      country: 'Oman',
      joinedDate: '2026-06-01',
      expiryDate: '2026-12-01',
      paidAmount: 0,
      paymentStatus: 'Paid',
      phone: '+968 2444 8888'
    },
    {
      id: 'usub_9',
      name: 'Yousef Al-Kandari',
      email: 'yousef@kuwait.kw',
      plan: '6-Month Package',
      packageType: '6-Month Package',
      country: 'Kuwait',
      joinedDate: '2026-05-15',
      expiryDate: '2026-11-15',
      paidAmount: 35.94,
      paymentStatus: 'Paid',
      phone: '+965 2222 1111'
    },
    {
      id: 'usub_10',
      name: 'Aarav Patel',
      email: 'aarav.patel@gmail.in',
      plan: '1-Year Package',
      packageType: '1-Year Package',
      country: 'India',
      joinedDate: '2026-04-20',
      expiryDate: '2026-10-20',
      paidAmount: 71.94,
      paymentStatus: 'Paid',
      phone: '+91 98765 43210'
    },
    {
      id: 'usub_11',
      name: 'Zainab Khan',
      email: 'zainab.khan@yahoo.pk',
      plan: '6-Month Package',
      packageType: '6-Month Package',
      country: 'Pakistan',
      joinedDate: '2026-01-10',
      expiryDate: '2026-07-10',
      paidAmount: 35.94,
      paymentStatus: 'Paid',
      phone: '+92 300 1234567'
    },
    {
      id: 'usub_12',
      name: 'Liam Davies',
      email: 'liam.davies@canada.ca',
      plan: '1-Year Package',
      packageType: '1-Year Package',
      country: 'Canada',
      joinedDate: '2026-02-25',
      expiryDate: '2026-08-25',
      paidAmount: 71.94,
      paymentStatus: 'Paid',
      phone: '+1 416 555 0192'
    }
  ]);

  // Editing User package modal state
  const [selectedUserPkgToEdit, setSelectedUserPkgToEdit] = useState<UserSubscriptionPackage | null>(null);
  const [editUserPkgPrice, setEditUserPkgPrice] = useState<number>(0);
  const [editUserPkgSavedLimit, setEditUserPkgSavedLimit] = useState<string>('Unlimited');
  const [editUserPkgFeatures, setEditUserPkgFeatures] = useState<string>('');

  // Editing individual user subscription modal state
  const [selectedUserSub, setSelectedUserSub] = useState<UserSubscriber | null>(null);
  const [editUserSubPlan, setEditUserSubPlan] = useState<string>('');
  const [editUserSubPackageType, setEditUserSubPackageType] = useState<'1-Year Package' | '6-Month Package'>('1-Year Package');
  const [editUserSubExpiry, setEditUserSubExpiry] = useState<string>('');
  const [editUserSubStatus, setEditUserSubStatus] = useState<PaymentStatus>('Paid');

  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Selected Country for country-wise dynamic subscription reporting
  const [selectedCountryReport, setSelectedCountryReport] = useState<string>('All Countries');
  
  // Independent country filter states for each module
  const [selectedSupermarketCountry, setSelectedSupermarketCountry] = useState<string>('All Countries');
  const [selectedUserCountry, setSelectedUserCountry] = useState<string>('All Countries');

  // Unified helper to assign country to supermarket merchants based on city or ID
  const getMerchantWithCountry = (m: Merchant) => {
    let country = 'United Arab Emirates';
    const emailLower = m.email.toLowerCase();
    const nameLower = m.businessName.toLowerCase();
    
    if (emailLower.includes('.qa') || nameLower.includes('qatar')) {
      country = 'Qatar';
    } else if (emailLower.includes('.sa') || nameLower.includes('saudi') || nameLower.includes('ksa')) {
      country = 'Saudi Arabia';
    } else if (emailLower.includes('.om') || nameLower.includes('oman')) {
      country = 'Oman';
    } else if (emailLower.includes('.kw') || nameLower.includes('kuwait') || nameLower.includes('kwait')) {
      country = 'Kuwait';
    } else if (emailLower.includes('.in') || nameLower.includes('india') || nameLower.includes('inida')) {
      country = 'India';
    } else if (emailLower.includes('.pk') || nameLower.includes('pakistan') || nameLower.includes('paistan')) {
      country = 'Pakistan';
    } else if (emailLower.includes('.ca') || nameLower.includes('canada')) {
      country = 'Canada';
    } else if (m.id === 'mer_2' || emailLower.includes('.com') || emailLower.includes('.us')) {
      country = 'United States';
    } else if (m.id === 'mer_3' || emailLower.includes('.io') || emailLower.includes('.uk') || emailLower.includes('.co.uk')) {
      country = 'United Kingdom';
    } else if (emailLower.includes('.jp') || nameLower.includes('tokyo') || nameLower.includes('japan')) {
      country = 'Japan';
    } else if (emailLower.includes('.br') || nameLower.includes('brazil') || nameLower.includes('rio')) {
      country = 'Brazil';
    } else if (emailLower.includes('.fr') || nameLower.includes('paris') || nameLower.includes('france')) {
      country = 'France';
    }
    return { ...m, country };
  };

  // Helper for supermarket country-wise metrics calculations
  const getSupermarketCountryData = () => {
    const countryMerchants = merchants.map(getMerchantWithCountry)
      .filter(m => selectedSupermarketCountry === 'All Countries' || m.country === selectedSupermarketCountry);
    
    const totalPaid = countryMerchants.reduce((sum, m) => sum + m.paidAmount, 0);
    const totalDue = countryMerchants.reduce((sum, m) => sum + m.dueAmount, 0);
    const activeCount = countryMerchants.filter(m => m.paymentStatus !== 'Overdue').length;
    const expiredCount = countryMerchants.filter(m => m.paymentStatus === 'Overdue').length;

    return {
      records: countryMerchants,
      totalPaid,
      totalDue,
      activeCount,
      expiredCount
    };
  };

  // Helper for consumer user country-wise metrics calculations
  const getUserCountryData = () => {
    const countryUsers = userSubscribers
      .filter(u => selectedUserCountry === 'All Countries' || u.country === selectedUserCountry);
    
    const totalPaid = countryUsers.reduce((sum, u) => sum + u.paidAmount, 0);
    const yearlyCount = countryUsers.filter(u => u.packageType === '1-Year Package').length;
    const sixMonthCount = countryUsers.filter(u => u.packageType === '6-Month Package').length;
    const activeCount = countryUsers.length;

    return {
      records: countryUsers,
      totalPaid,
      yearlyCount,
      sixMonthCount,
      activeCount
    };
  };

  // Country-wise details for supermarket
  const getCountryStats = () => {
    // We map cities/merchants to country names
    const stats: Record<string, { count: number; paid: number; due: number; over: number; totalRev: number }> = {
      'Qatar': { count: 0, paid: 0, due: 0, over: 0, totalRev: 0 },
      'United Arab Emirates': { count: 0, paid: 0, due: 0, over: 0, totalRev: 0 },
      'Saudi Arabia': { count: 0, paid: 0, due: 0, over: 0, totalRev: 0 },
      'Oman': { count: 0, paid: 0, due: 0, over: 0, totalRev: 0 },
      'Kuwait': { count: 0, paid: 0, due: 0, over: 0, totalRev: 0 },
      'India': { count: 0, paid: 0, due: 0, over: 0, totalRev: 0 },
      'Pakistan': { count: 0, paid: 0, due: 0, over: 0, totalRev: 0 },
      'United States': { count: 0, paid: 0, due: 0, over: 0, totalRev: 0 },
      'Canada': { count: 0, paid: 0, due: 0, over: 0, totalRev: 0 },
      'United Kingdom': { count: 0, paid: 0, due: 0, over: 0, totalRev: 0 },
      'Japan': { count: 0, paid: 0, due: 0, over: 0, totalRev: 0 },
      'Brazil': { count: 0, paid: 0, due: 0, over: 0, totalRev: 0 },
      'France': { count: 0, paid: 0, due: 0, over: 0, totalRev: 0 }
    };

    merchants.forEach(m => {
      const mc = getMerchantWithCountry(m);
      const country = mc.country;

      if (!stats[country]) {
        stats[country] = { count: 0, paid: 0, due: 0, over: 0, totalRev: 0 };
      }

      stats[country].count += 1;
      stats[country].totalRev += m.paidAmount;
      if (m.paymentStatus === 'Paid') stats[country].paid += 1;
      else if (m.paymentStatus === 'Due') stats[country].due += 1;
      else if (m.paymentStatus === 'Overdue') stats[country].over += 1;
    });

    return Object.entries(stats).map(([country, values]) => ({
      country,
      ...values
    }));
  };

  const countryStats = getCountryStats();

  // Country-wise details for user (consumer)
  const getUserCountryStats = () => {
    const stats: Record<string, { count: number; paid: number; yearly: number; sixMonth: number; totalRev: number }> = {
      'Qatar': { count: 0, paid: 0, yearly: 0, sixMonth: 0, totalRev: 0 },
      'United Arab Emirates': { count: 0, paid: 0, yearly: 0, sixMonth: 0, totalRev: 0 },
      'Saudi Arabia': { count: 0, paid: 0, yearly: 0, sixMonth: 0, totalRev: 0 },
      'Oman': { count: 0, paid: 0, yearly: 0, sixMonth: 0, totalRev: 0 },
      'Kuwait': { count: 0, paid: 0, yearly: 0, sixMonth: 0, totalRev: 0 },
      'India': { count: 0, paid: 0, yearly: 0, sixMonth: 0, totalRev: 0 },
      'Pakistan': { count: 0, paid: 0, yearly: 0, sixMonth: 0, totalRev: 0 },
      'United States': { count: 0, paid: 0, yearly: 0, sixMonth: 0, totalRev: 0 },
      'Canada': { count: 0, paid: 0, yearly: 0, sixMonth: 0, totalRev: 0 },
      'United Kingdom': { count: 0, paid: 0, yearly: 0, sixMonth: 0, totalRev: 0 },
      'Japan': { count: 0, paid: 0, yearly: 0, sixMonth: 0, totalRev: 0 },
      'Brazil': { count: 0, paid: 0, yearly: 0, sixMonth: 0, totalRev: 0 },
      'France': { count: 0, paid: 0, yearly: 0, sixMonth: 0, totalRev: 0 }
    };

    userSubscribers.forEach(u => {
      const country = u.country;

      if (!stats[country]) {
        stats[country] = { count: 0, paid: 0, yearly: 0, sixMonth: 0, totalRev: 0 };
      }

      stats[country].count += 1;
      stats[country].totalRev += u.paidAmount;
      if (u.paymentStatus === 'Paid') stats[country].paid += 1;
      if (u.packageType === '1-Year Package') stats[country].yearly += 1;
      else stats[country].sixMonth += 1;
    });

    return Object.entries(stats).map(([country, values]) => ({
      country,
      ...values
    }));
  };

  const userCountrySummaryStats = getUserCountryStats();
  const userCountryStats = getUserCountryData();

  const handleExportSupermarketCountryCSV = () => {
    const { records, totalPaid, totalDue, activeCount, expiredCount } = getSupermarketCountryData();
    const filename = `supermarket_${selectedSupermarketCountry.toLowerCase().replace(/\s+/g, '_')}_subscription_report.csv`;
    
    const headers = [
      'Store ID',
      'Business Name',
      'Owner Name',
      'Email Address',
      'Operating Country',
      'Subscription Plan',
      'Amount Paid ($)',
      'Outstanding Due ($)',
      'Validity Period / Expiry Date',
      'Payment Status'
    ];

    const rows = records.map(r => [
      r.id,
      r.businessName,
      r.ownerName,
      r.email,
      r.country,
      r.subscriptionPlan,
      r.paidAmount.toFixed(2),
      r.dueAmount.toFixed(2),
      r.subscriptionEnd,
      r.paymentStatus
    ]);

    const summaryRows = [
      ['SUPERMARKET SUBSCRIPTION AND PAYMENT REPORT', '', '', '', '', '', '', '', '', ''],
      ['Country Segment:', selectedSupermarketCountry, '', '', '', '', '', '', '', ''],
      ['Report Generation Date:', '2026-08-18', '', '', '', '', '', '', '', ''],
      ['Total Active Merchants:', activeCount, '', '', '', '', '', '', '', ''],
      ['Total Expired / Overdue Merchants:', expiredCount, '', '', '', '', '', '', '', ''],
      ['Total Paid Revenue Collected:', `$${totalPaid.toFixed(2)}`, '', '', '', '', '', '', '', ''],
      ['Total Outstanding Dues:', `$${totalDue.toFixed(2)}`, '', '', '', '', '', '', '', ''],
      ['Total Combined Value:', `$${(totalPaid + totalDue).toFixed(2)}`, '', '', '', '', '', '', '', ''],
      [], 
      headers
    ];

    const allCsvRows = [...summaryRows, ...rows];

    const csvContentRows = [];
    for (const row of allCsvRows) {
      const values = row.map(val => {
        const escaped = ('' + (val === undefined || val === null ? '' : val)).replace(/"/g, '""');
        return `"${escaped}"`;
      });
      csvContentRows.push(values.join(','));
    }

    const blob = new Blob([csvContentRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('success', `Supermarket CSV export for ${selectedSupermarketCountry} generated successfully.`);
  };

  const handleDownloadSupermarketPDF = () => {
    const { records, totalPaid, totalDue, activeCount, expiredCount } = getSupermarketCountryData();
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      addToast('error', 'Pop-up blocker is preventing PDF print window. Please allow pop-ups.');
      return;
    }

    const reportDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Supermarket Subscription Report - ${selectedSupermarketCountry}</title>
        <style>
          body {
            font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif;
            color: #1e293b;
            padding: 40px;
            margin: 0;
            background-color: #ffffff;
            font-size: 12px;
          }
          .header {
            border-bottom: 3px solid #1e62ec;
            padding-bottom: 20px;
            margin-bottom: 30px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
          }
          .header h1 {
            margin: 0;
            font-size: 24px;
            color: #0f172a;
            font-weight: 800;
            letter-spacing: -0.5px;
          }
          .header p {
            margin: 5px 0 0 0;
            font-size: 12px;
            color: #64748b;
            font-weight: 500;
          }
          .meta-info {
            text-align: right;
          }
          .meta-info div {
            font-size: 11px;
            color: #475569;
            font-weight: 600;
            margin-bottom: 4px;
          }
          .summary-grid {
            display: grid;
            grid-template-cols: repeat(5, 1fr);
            gap: 15px;
            margin-bottom: 30px;
          }
          .summary-card {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 15px;
            text-align: center;
          }
          .summary-card span {
            font-size: 10px;
            color: #64748b;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            display: block;
            margin-bottom: 5px;
          }
          .summary-card h2 {
            margin: 0;
            font-size: 18px;
            font-weight: 800;
            color: #0f172a;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }
          th {
            background-color: #f1f5f9;
            color: #334155;
            font-weight: 700;
            text-transform: uppercase;
            font-size: 9px;
            letter-spacing: 0.5px;
            padding: 12px 10px;
            border-bottom: 2px solid #cbd5e1;
            text-align: left;
          }
          td {
            padding: 12px 10px;
            border-bottom: 1px solid #e2e8f0;
            font-size: 11px;
            color: #334155;
          }
          .badge {
            display: inline-block;
            padding: 3px 8px;
            border-radius: 9999px;
            font-size: 9px;
            font-weight: 800;
            text-transform: uppercase;
          }
          .badge-tier {
            background-color: #eff6ff;
            color: #1e62ec;
            border: 1px solid #bfdbfe;
          }
          .footer {
            margin-top: 50px;
            border-top: 1px solid #e2e8f0;
            padding-top: 15px;
            text-align: center;
            font-size: 10px;
            color: #94a3b8;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1>Supermarket Subscription Ledger</h1>
            <p>Geographic Financial Report • ${selectedSupermarketCountry}</p>
          </div>
          <div class="meta-info">
            <div>Report Generated: ${reportDate}</div>
            <div>Prepared For: Super Admin Console</div>
            <div>Segment Scope: Supermarkets Only</div>
          </div>
        </div>

        <div class="summary-grid">
          <div class="summary-card">
            <span>Total Value</span>
            <h2>$${(totalPaid + totalDue).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
          </div>
          <div class="summary-card">
            <span>Paid Revenue</span>
            <h2 style="color: #10b981;">$${totalPaid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
          </div>
          <div class="summary-card">
            <span>Outstanding Dues</span>
            <h2 style="color: #ef4444;">$${totalDue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
          </div>
          <div class="summary-card">
            <span>Active Stores</span>
            <h2>${activeCount}</h2>
          </div>
          <div class="summary-card">
            <span>Expired / Overdue</span>
            <h2>${expiredCount}</h2>
          </div>
        </div>

        <h3 style="font-size: 14px; font-weight: 800; color: #0f172a; margin-top: 30px; border-left: 4px solid #1e62ec; padding-left: 10px;">
          Supermarket Subscription Directory (${selectedSupermarketCountry})
        </h3>
        
        <table>
          <thead>
            <tr>
              <th style="width: 8%;">ID</th>
              <th style="width: 32%;">Merchant / Store Name</th>
              <th style="width: 15%;">Active Plan</th>
              <th style="width: 15%;">Paid To Date</th>
              <th style="width: 15%;">Outstanding Due</th>
              <th style="width: 15%;">Renewal Expiry</th>
            </tr>
          </thead>
          <tbody>
            ${records.map(r => `
              <tr>
                <td style="font-family: monospace; font-weight: bold; color: #64748b;">${r.id}</td>
                <td>
                  <strong style="color: #0f172a;">${r.businessName}</strong><br/>
                  <span style="font-size: 9px; color: #64748b;">${r.ownerName} • ${r.email}</span>
                </td>
                <td>
                  <span class="badge badge-tier">${r.subscriptionPlan}</span>
                </td>
                <td style="font-weight: bold; color: #10b981;">$${r.paidAmount.toFixed(2)}</td>
                <td style="font-weight: bold; color: ${r.dueAmount > 0 ? '#ef4444' : '#64748b'}">$${r.dueAmount.toFixed(2)}</td>
                <td style="color: #64748b; font-weight: bold;">${r.subscriptionEnd}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="footer">
          <p>Confidential • Supermarket Segment Country Report • Page 1 of 1.</p>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 500);
          }
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
    addToast('success', `PDF Document viewer opened for Supermarkets in ${selectedSupermarketCountry}.`);
  };

  const handleExportUserCountryCSV = () => {
    const { records, totalPaid, yearlyCount, sixMonthCount, activeCount } = getUserCountryData();
    const filename = `user_${selectedUserCountry.toLowerCase().replace(/\s+/g, '_')}_subscription_report.csv`;
    
    const headers = [
      'Subscriber ID',
      'Name',
      'Email Address',
      'Operating Country',
      'Subscription Plan',
      'Total Paid ($)',
      'Selected Package',
      'Next Renewal / Expiry Date',
      'Payment Status'
    ];

    const rows = records.map(r => [
      r.id,
      r.name,
      r.email,
      r.country,
      r.plan,
      r.paidAmount.toFixed(2),
      r.packageType || '1-Year Package',
      r.expiryDate,
      r.paymentStatus
    ]);

    const summaryRows = [
      ['USER SUBSCRIPTION AND PAYMENT REPORT', '', '', '', '', '', '', '', ''],
      ['Country Segment:', selectedUserCountry, '', '', '', '', '', '', ''],
      ['Report Generation Date:', '2026-08-18', '', '', '', '', '', '', ''],
      ['Total Active Users:', activeCount, '', '', '', '', '', '', ''],
      ['1-Year Package Users:', yearlyCount, '', '', '', '', '', '', ''],
      ['6-Month Package Users:', sixMonthCount, '', '', '', '', '', '', ''],
      ['Total Paid Revenue Collected:', `$${totalPaid.toFixed(2)}`, '', '', '', '', '', '', ''],
      [], 
      headers
    ];

    const allCsvRows = [...summaryRows, ...rows];

    const csvContentRows = [];
    for (const row of allCsvRows) {
      const values = row.map(val => {
        const escaped = ('' + (val === undefined || val === null ? '' : val)).replace(/"/g, '""');
        return `"${escaped}"`;
      });
      csvContentRows.push(values.join(','));
    }

    const blob = new Blob([csvContentRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('success', `User CSV export for ${selectedUserCountry} generated successfully.`);
  };

  const handleDownloadUserPDF = () => {
    const { records, totalPaid, yearlyCount, sixMonthCount, activeCount } = getUserCountryData();
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      addToast('error', 'Pop-up blocker is preventing PDF print window. Please allow pop-ups.');
      return;
    }

    const reportDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>User Subscription Report - ${selectedUserCountry}</title>
        <style>
          body {
            font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif;
            color: #1e293b;
            padding: 40px;
            margin: 0;
            background-color: #ffffff;
            font-size: 12px;
          }
          .header {
            border-bottom: 3px solid #7c3aed;
            padding-bottom: 20px;
            margin-bottom: 30px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
          }
          .header h1 {
            margin: 0;
            font-size: 24px;
            color: #0f172a;
            font-weight: 800;
            letter-spacing: -0.5px;
          }
          .header p {
            margin: 5px 0 0 0;
            font-size: 12px;
            color: #64748b;
            font-weight: 500;
          }
          .meta-info {
            text-align: right;
          }
          .meta-info div {
            font-size: 11px;
            color: #475569;
            font-weight: 600;
            margin-bottom: 4px;
          }
          .summary-grid {
            display: grid;
            grid-template-cols: repeat(4, 1fr);
            gap: 15px;
            margin-bottom: 30px;
          }
          .summary-card {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 15px;
            text-align: center;
          }
          .summary-card span {
            font-size: 10px;
            color: #64748b;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            display: block;
            margin-bottom: 5px;
          }
          .summary-card h2 {
            margin: 0;
            font-size: 18px;
            font-weight: 800;
            color: #0f172a;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }
          th {
            background-color: #f1f5f9;
            color: #334155;
            font-weight: 700;
            text-transform: uppercase;
            font-size: 9px;
            letter-spacing: 0.5px;
            padding: 12px 10px;
            border-bottom: 2px solid #cbd5e1;
            text-align: left;
          }
          td {
            padding: 12px 10px;
            border-bottom: 1px solid #e2e8f0;
            font-size: 11px;
            color: #334155;
          }
          .badge {
            display: inline-block;
            padding: 3px 8px;
            border-radius: 9999px;
            font-size: 9px;
            font-weight: 800;
            text-transform: uppercase;
          }
          .badge-tier {
            background-color: #faf5ff;
            color: #7c3aed;
            border: 1px solid #e9d5ff;
          }
          .footer {
            margin-top: 50px;
            border-top: 1px solid #e2e8f0;
            padding-top: 15px;
            text-align: center;
            font-size: 10px;
            color: #94a3b8;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1>User Subscription Ledger</h1>
            <p>Geographic Financial Report • ${selectedUserCountry}</p>
          </div>
          <div class="meta-info">
            <div>Report Generated: ${reportDate}</div>
            <div>Prepared For: Super Admin Console</div>
            <div>Segment Scope: Premium Consumers Only</div>
          </div>
        </div>

        <div class="summary-grid">
          <div class="summary-card">
            <span>Total Value Collected</span>
            <h2 style="color: #10b981;">$${totalPaid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
          </div>
          <div class="summary-card">
            <span>1-Year Packages</span>
            <h2 style="color: #7c3aed;">${yearlyCount}</h2>
          </div>
          <div class="summary-card">
            <span>6-Month Packages</span>
            <h2 style="color: #2563eb;">${sixMonthCount}</h2>
          </div>
          <div class="summary-card">
            <span>Active Subscribers</span>
            <h2>${activeCount}</h2>
          </div>
        </div>

        <h3 style="font-size: 14px; font-weight: 800; color: #0f172a; margin-top: 30px; border-left: 4px solid #7c3aed; padding-left: 10px;">
          User Subscription Directory (${selectedUserCountry})
        </h3>
        
        <table>
          <thead>
            <tr>
              <th style="width: 8%;">ID</th>
              <th style="width: 30%;">Subscriber Name</th>
              <th style="width: 15%;">Active Plan</th>
              <th style="width: 15%;">Total Paid</th>
              <th style="width: 17%;">Package Selected</th>
              <th style="width: 15%;">Next Renewal</th>
            </tr>
          </thead>
          <tbody>
            ${records.map(r => `
              <tr>
                <td style="font-family: monospace; font-weight: bold; color: #64748b;">${r.id}</td>
                <td>
                  <strong style="color: #0f172a;">${r.name}</strong><br/>
                  <span style="font-size: 9px; color: #64748b;">${r.email}</span>
                </td>
                <td>
                  <span class="badge badge-tier">${r.plan}</span>
                </td>
                <td style="font-weight: bold; color: #10b981;">$${r.paidAmount.toFixed(2)}</td>
                <td style="font-weight: bold; color: #7c3aed;">${r.packageType || '1-Year Package'}</td>
                <td style="color: #64748b; font-weight: bold;">${r.expiryDate}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="footer">
          <p>Confidential • Consumer User Segment Country Report • Page 1 of 1.</p>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 500);
          }
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
    addToast('success', `PDF Document viewer opened for Users in ${selectedUserCountry}.`);
  };

  const getFilteredCountryData = () => {
    // Collect all supermarket subscribers for the selected country
    const countryMerchants = merchants.map(m => {
      let country = 'United Arab Emirates';
      if (m.city === 'New York') {
        country = 'United States';
      } else if (m.city === 'London') {
        country = 'United Kingdom';
      } else if (m.email.includes('.com') && m.id === 'mer_2') {
        country = 'United States';
      } else if (m.email.includes('.io') || m.id === 'mer_3') {
        country = 'United Kingdom';
      }
      return {
        id: m.id,
        name: m.businessName,
        email: m.email,
        type: 'Supermarket Store',
        plan: m.subscriptionPlan,
        country,
        paidAmount: m.paidAmount,
        dueAmount: m.dueAmount,
        status: m.paymentStatus,
        expiryDate: m.subscriptionEnd
      };
    }).filter(m => selectedCountryReport === 'All Countries' || m.country === selectedCountryReport);

    // Collect all user subscribers for the selected country
    const countryUsers = userSubscribers.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      type: 'Consumer User',
      plan: u.plan,
      country: u.country,
      paidAmount: u.paidAmount,
      dueAmount: u.dueAmount,
      status: u.paymentStatus,
      expiryDate: u.expiryDate
    })).filter(u => selectedCountryReport === 'All Countries' || u.country === selectedCountryReport);

    const combined = [...countryMerchants, ...countryUsers];

    // Compute metrics
    const totalPaid = combined.reduce((sum, item) => sum + item.paidAmount, 0);
    const totalDue = combined.reduce((sum, item) => sum + item.dueAmount, 0);
    const totalSubscription = totalPaid + totalDue;

    const activeCount = combined.filter(item => item.status !== 'Overdue').length;
    const expiredCount = combined.filter(item => item.status === 'Overdue').length;

    return {
      records: combined,
      totalPaid,
      totalDue,
      totalSubscription,
      activeCount,
      expiredCount
    };
  };

  const handleExportSelectedCountryCSV = () => {
    const { records, totalPaid, totalDue, totalSubscription, activeCount, expiredCount } = getFilteredCountryData();
    const filename = `${selectedCountryReport.toLowerCase().replace(/\s+/g, '_')}_subscription_report.csv`;
    
    const headers = [
      'Subscriber ID',
      'Segment Type',
      'Name / Business Store',
      'Email Address',
      'Operating Country',
      'Subscription Plan Package',
      'Paid Amount ($)',
      'Outstanding Due ($)',
      'Total Subscription Value ($)',
      'Next Renewal / Validity Expiry',
      'Payment Status'
    ];

    const rows = records.map(r => [
      r.id,
      r.type,
      r.name,
      r.email,
      r.country,
      r.plan,
      r.paidAmount.toFixed(2),
      r.dueAmount.toFixed(2),
      (r.paidAmount + r.dueAmount).toFixed(2),
      r.expiryDate,
      r.status
    ]);

    const summaryRows = [
      ['COUNTRY SUBSCRIPTION AND PAYMENT REPORT', '', '', '', '', '', '', '', '', '', ''],
      ['Country Segment:', selectedCountryReport, '', '', '', '', '', '', '', '', ''],
      ['Report Generation Date:', '2026-08-18', '', '', '', '', '', '', '', '', ''],
      ['Total Active Licenses:', activeCount, '', '', '', '', '', '', '', '', ''],
      ['Total Expired Licenses:', expiredCount, '', '', '', '', '', '', '', '', ''],
      ['Total Paid Amount Collected:', `$${totalPaid.toFixed(2)}`, '', '', '', '', '', '', '', '', ''],
      ['Total Outstanding Dues:', `$${totalDue.toFixed(2)}`, '', '', '', '', '', '', '', '', ''],
      ['Total Subscription Amount Value:', `$${totalSubscription.toFixed(2)}`, '', '', '', '', '', '', '', '', ''],
      [], 
      headers
    ];

    const allCsvRows = [...summaryRows, ...rows];

    const csvContentRows = [];
    for (const row of allCsvRows) {
      const values = row.map(val => {
        const escaped = ('' + (val === undefined || val === null ? '' : val)).replace(/"/g, '""');
        return `"${escaped}"`;
      });
      csvContentRows.push(values.join(','));
    }

    const blob = new Blob([csvContentRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('success', `Excel export for ${selectedCountryReport} successfully generated.`);
  };

  const handleDownloadPDF = () => {
    const { records, totalPaid, totalDue, totalSubscription, activeCount, expiredCount } = getFilteredCountryData();
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      addToast('error', 'Pop-up blocker is preventing PDF print window. Please allow pop-ups.');
      return;
    }

    const reportDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Subscription & Payment Report - ${selectedCountryReport}</title>
        <style>
          body {
            font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif;
            color: #1e293b;
            padding: 40px;
            margin: 0;
            background-color: #ffffff;
            font-size: 12px;
          }
          .header {
            border-bottom: 3px solid #10b981;
            padding-bottom: 20px;
            margin-bottom: 30px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
          }
          .header h1 {
            margin: 0;
            font-size: 24px;
            color: #0f172a;
            font-weight: 800;
            letter-spacing: -0.5px;
          }
          .header p {
            margin: 5px 0 0 0;
            font-size: 12px;
            color: #64748b;
            font-weight: 500;
          }
          .meta-info {
            text-align: right;
          }
          .meta-info div {
            font-size: 11px;
            color: #475569;
            font-weight: 600;
            margin-bottom: 4px;
          }
          .summary-grid {
            display: grid;
            grid-template-cols: repeat(5, 1fr);
            gap: 15px;
            margin-bottom: 30px;
          }
          .summary-card {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 15px;
            text-align: center;
          }
          .summary-card span {
            font-size: 10px;
            color: #64748b;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            display: block;
            margin-bottom: 5px;
          }
          .summary-card h2 {
            margin: 0;
            font-size: 18px;
            font-weight: 800;
            color: #0f172a;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }
          th {
            background-color: #f1f5f9;
            color: #334155;
            font-weight: 700;
            text-transform: uppercase;
            font-size: 9px;
            letter-spacing: 0.5px;
            padding: 12px 10px;
            border-bottom: 2px solid #cbd5e1;
            text-align: left;
          }
          td {
            padding: 12px 10px;
            border-bottom: 1px solid #e2e8f0;
            font-size: 11px;
            color: #334155;
          }
          .badge {
            display: inline-block;
            padding: 3px 8px;
            border-radius: 9999px;
            font-size: 9px;
            font-weight: 800;
            text-transform: uppercase;
          }
          .badge-supermarket {
            background-color: #eff6ff;
            color: #1e62ec;
            border: 1px solid #bfdbfe;
          }
          .badge-user {
            background-color: #faf5ff;
            color: #7c3aed;
            border: 1px solid #e9d5ff;
          }
          .badge-paid {
            background-color: #ecfdf5;
            color: #10b981;
          }
          .badge-due {
            background-color: #fffbeb;
            color: #d97706;
          }
          .badge-overdue {
            background-color: #fef2f2;
            color: #ef4444;
          }
          .badge-pending {
            background-color: #f0fdf4;
            color: #16a34a;
          }
          .footer {
            margin-top: 50px;
            border-top: 1px solid #e2e8f0;
            padding-top: 15px;
            text-align: center;
            font-size: 10px;
            color: #94a3b8;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1>Executive Subscription Ledger</h1>
            <p>Geographic Financial Report • ${selectedCountryReport}</p>
          </div>
          <div class="meta-info">
            <div>Report Generated: ${reportDate}</div>
            <div>Prepared For: Super Admin Console</div>
            <div>Document Ref: LGR-2026-${selectedCountryReport.toUpperCase().replace(/\s+/g, '')}</div>
          </div>
        </div>

        <div class="summary-grid">
          <div class="summary-card">
            <span>Total Value</span>
            <h2>$${totalSubscription.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
          </div>
          <div class="summary-card">
            <span>Total Paid Collected</span>
            <h2 style="color: #10b981;">$${totalPaid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
          </div>
          <div class="summary-card">
            <span>Total Outstanding</span>
            <h2 style="color: #ef4444;">$${totalDue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
          </div>
          <div class="summary-card">
            <span>Active Licenses</span>
            <h2>${activeCount}</h2>
          </div>
          <div class="summary-card">
            <span>Expired / Overdue</span>
            <h2>${expiredCount}</h2>
          </div>
        </div>

        <h3 style="font-size: 14px; font-weight: 800; color: #0f172a; margin-top: 30px; border-left: 4px solid #10b981; padding-left: 10px;">
          Paid & Due Subscription Directory
        </h3>
        
        <table>
          <thead>
            <tr>
              <th style="width: 5%;">ID</th>
              <th style="width: 25%;">Subscriber Name / Business</th>
              <th style="width: 15%;">Segment Type</th>
              <th style="width: 15%;">Membership Plan</th>
              <th style="width: 12%;">Paid Amount</th>
              <th style="width: 12%;">Owed Due</th>
              <th style="width: 11%;">Expiry Renewal</th>
              <th style="width: 10%;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${records.map(r => `
              <tr>
                <td style="font-family: monospace; font-weight: bold; color: #64748b;">${r.id}</td>
                <td>
                  <strong style="color: #0f172a;">${r.name}</strong><br/>
                  <span style="font-size: 9px; color: #64748b; font-family: monospace;">${r.email}</span>
                </td>
                <td>
                  <span class="badge ${r.type === 'Supermarket Store' ? 'badge-supermarket' : 'badge-user'}">
                    ${r.type}
                  </span>
                </td>
                <td><strong style="color: #475569;">${r.plan}</strong></td>
                <td style="font-weight: bold; color: #10b981;">$${r.paidAmount.toFixed(2)}</td>
                <td style="font-weight: bold; color: ${r.dueAmount > 0 ? '#ef4444' : '#64748b'}">$${r.dueAmount.toFixed(2)}</td>
                <td style="color: #64748b; font-weight: bold;">${r.expiryDate}</td>
                <td>
                  <span class="badge badge-${r.status.toLowerCase()}">${r.status}</span>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="footer">
          <p>Confidential • System Generated Document from AI Studio Super Admin Portal. Page 1 of 1.</p>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 500);
          }
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
    addToast('success', `PDF Document viewer opened for ${selectedCountryReport}.`);
  };

  const getCountrySubscriptionReports = () => {
    const countries = [
      'United Arab Emirates',
      'United States',
      'United Kingdom',
      'Japan',
      'Brazil',
      'France'
    ];

    const report: Record<string, {
      country: string;
      supermarketCount: number;
      supermarketPaid: number;
      supermarketDue: number;
      userCount: number;
      userPaid: number;
      userDue: number;
      totalPaid: number;
      totalDue: number;
    }> = {};

    countries.forEach(c => {
      report[c] = {
        country: c,
        supermarketCount: 0,
        supermarketPaid: 0,
        supermarketDue: 0,
        userCount: 0,
        userPaid: 0,
        userDue: 0,
        totalPaid: 0,
        totalDue: 0
      };
    });

    // Aggregate supermarkets
    merchants.forEach(m => {
      let country = 'United Arab Emirates';
      if (m.city === 'New York') {
        country = 'United States';
      } else if (m.city === 'London') {
        country = 'United Kingdom';
      } else if (m.email.includes('.com') && m.id === 'mer_2') {
        country = 'United States';
      } else if (m.email.includes('.io') || m.id === 'mer_3') {
        country = 'United Kingdom';
      }
      
      if (!report[country]) {
        report[country] = {
          country,
          supermarketCount: 0,
          supermarketPaid: 0,
          supermarketDue: 0,
          userCount: 0,
          userPaid: 0,
          userDue: 0,
          totalPaid: 0,
          totalDue: 0
        };
      }

      report[country].supermarketCount += 1;
      report[country].supermarketPaid += m.paidAmount;
      report[country].supermarketDue += m.dueAmount;
    });

    // Aggregate users
    userSubscribers.forEach(u => {
      const country = u.country;
      if (!report[country]) {
        report[country] = {
          country,
          supermarketCount: 0,
          supermarketPaid: 0,
          supermarketDue: 0,
          userCount: 0,
          userPaid: 0,
          userDue: 0,
          totalPaid: 0,
          totalDue: 0
        };
      }

      report[country].userCount += 1;
      report[country].userPaid += u.paidAmount;
      report[country].userDue += u.dueAmount;
    });

    // Compute totals
    return Object.values(report).map(r => {
      r.totalPaid = r.supermarketPaid + r.userPaid;
      r.totalDue = r.supermarketDue + r.userDue;
      return r;
    });
  };

  // Excel (CSV) export function
  const handleExportCSV = (type: 'supermarkets' | 'users' | 'country_wise' | 'packages') => {
    let headers: string[] = [];
    let rows: any[][] = [];
    let filename = '';

    if (type === 'supermarkets') {
      filename = 'supermarket_subscriptions_report.csv';
      headers = [
        'Store ID',
        'Business Name',
        'Owner Name',
        'Email',
        'City/Country',
        'Subscription Plan',
        'Paid Amount ($)',
        'Due Amount ($)',
        'Next Renewal / End Date',
        'Payment Status'
      ];
      rows = merchants.map(m => {
        let country = 'United Arab Emirates';
        if (m.city === 'New York') {
          country = 'United States';
        } else if (m.city === 'London') {
          country = 'United Kingdom';
        }
        return [
          m.id,
          m.businessName,
          m.ownerName,
          m.email,
          `${m.city}, ${country}`,
          m.subscriptionPlan,
          m.paidAmount,
          m.dueAmount,
          m.subscriptionEnd,
          m.paymentStatus
        ];
      });
    } else if (type === 'users') {
      filename = 'user_subscriptions_report.csv';
      headers = [
        'Subscriber ID',
        'Name',
        'Email',
        'Phone',
        'Country',
        'Joined Date',
        'Renewal Expiry Date',
        'Package Plan',
        'Paid Amount ($)',
        'Owed Dues ($)',
        'Status'
      ];
      rows = userSubscribers.map(u => [
        u.id,
        u.name,
        u.email,
        u.phone,
        u.country,
        u.joinedDate,
        u.expiryDate,
        u.plan,
        u.paidAmount,
        u.dueAmount,
        u.paymentStatus
      ]);
    } else if (type === 'country_wise') {
      filename = 'country_wise_payment_report.csv';
      headers = [
        'Country',
        'Supermarkets Count',
        'Supermarket Paid ($)',
        'Supermarket Due ($)',
        'Consumers Count',
        'Consumers Paid ($)',
        'Consumers Due ($)',
        'Total Collected ($)',
        'Total Outstanding ($)'
      ];
      rows = getCountrySubscriptionReports().map(r => [
        r.country,
        r.supermarketCount,
        r.supermarketPaid,
        r.supermarketDue,
        r.userCount,
        r.userPaid,
        r.userDue,
        r.totalPaid,
        r.totalDue
      ]);
    } else if (type === 'packages') {
      filename = 'subscription_package_details.csv';
      headers = [
        'Package ID',
        'Segment',
        'Plan Name',
        'Price Per Month ($)',
        'Max Stores / Saved Flyers',
        'Max Branches',
        'Max Flyers',
        'Included Features'
      ];
      
      // Combine business plans and consumer packages
      const businessRows = plans.map(p => [
        p.id,
        'Supermarket Store',
        p.name,
        p.pricePerMonth,
        p.maxStores,
        p.maxBranches,
        p.maxFlyers,
        p.features.join(' | ')
      ]);

      const consumerRows = userPackages.map(p => [
        p.id,
        'Consumer User',
        p.name,
        p.pricePerMonth,
        p.maxSavedFlyers,
        'N/A',
        'N/A',
        p.features.join(' | ')
      ]);

      rows = [...businessRows, ...consumerRows];
    }

    // Standard RFC 4180 CSV generation
    const csvRows = [];
    csvRows.push(headers.join(','));
    for (const row of rows) {
      const values = row.map(val => {
        const escaped = ('' + (val === undefined || val === null ? '' : val)).replace(/"/g, '""');
        return `"${escaped}"`;
      });
      csvRows.push(values.join(','));
    }

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('success', `Export completed! ${filename} downloaded successfully.`);
  };

  // Handlers for package edits
  const handleOpenEditPackage = (pkg: SubscriptionPlan) => {
    setSelectedPackageToEdit(pkg);
    setEditPackagePrice(pkg.pricePerMonth);
    setEditPackageStores(pkg.maxStores);
    setEditPackageBranches(pkg.maxBranches);
    setEditPackageFlyers(pkg.maxFlyers);
    setEditPackageFeatures(pkg.features.join(', '));
  };

  const handleSavePackageChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackageToEdit) return;

    const featureArr = editPackageFeatures
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    updateSubscriptionPackage(selectedPackageToEdit.id, {
      pricePerMonth: editPackagePrice,
      maxStores: editPackageStores,
      maxBranches: editPackageBranches,
      maxFlyers: editPackageFlyers,
      features: featureArr
    });

    setSelectedPackageToEdit(null);
    addToast('success', `${selectedPackageToEdit.name} subscription package updated!`);
  };

  // User package edit handlers
  const handleOpenEditUserPackage = (pkg: UserSubscriptionPackage) => {
    setSelectedUserPkgToEdit(pkg);
    setEditUserPkgPrice(pkg.pricePerMonth);
    setEditUserPkgSavedLimit(pkg.maxSavedFlyers.toString());
    setEditUserPkgFeatures(pkg.features.join(', '));
  };

  const handleSaveUserPackageChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserPkgToEdit) return;

    const limitVal = editUserPkgSavedLimit.toLowerCase() === 'unlimited' 
      ? 'Unlimited' 
      : parseInt(editUserPkgSavedLimit) || 5;

    const featureArr = editUserPkgFeatures
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    setUserPackages(prev =>
      prev.map(p =>
        p.id === selectedUserPkgToEdit.id
          ? {
              ...p,
              pricePerMonth: editUserPkgPrice,
              maxSavedFlyers: limitVal,
              features: featureArr
            }
          : p
      )
    );

    setSelectedUserPkgToEdit(null);
    addToast('success', `${selectedUserPkgToEdit.name} consumer package updated successfully.`);
  };

  // User subscription row edit handlers
  const handleOpenEditUserSub = (sub: UserSubscriber) => {
    setSelectedUserSub(sub);
    setEditUserSubPlan(sub.plan);
    setEditUserSubPackageType(sub.packageType || '1-Year Package');
    setEditUserSubExpiry(sub.expiryDate);
    setEditUserSubStatus(sub.paymentStatus);
  };

  const handleSaveUserSubChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserSub) return;

    setUserSubscribers(prev =>
      prev.map(s =>
        s.id === selectedUserSub.id
          ? {
              ...s,
              plan: editUserSubPlan,
              packageType: editUserSubPackageType,
              expiryDate: editUserSubExpiry,
              paymentStatus: editUserSubStatus
            }
          : s
      )
    );

    addToast('success', `Subscription details for ${selectedUserSub.name} updated successfully.`);
    setSelectedUserSub(null);
  };

  const handleOpenEdit = (m: Merchant) => {
    setSelectedMerchant(m);
    setNewTier(m.subscriptionPlan);
    setNewEndDate(m.subscriptionEnd);
  };

  const handleSavePlanChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMerchant) return;
    updateSubscriptionPlan(selectedMerchant.id, newTier, newEndDate);
    setSelectedMerchant(null);
    addToast('success', `Updated ${selectedMerchant.businessName}'s plan to ${newTier}`);
  };

  // Filter supermarket list
  const filteredMerchantsList = merchants.filter(m => {
    const matchesTier = !filterTierForMerchants || m.subscriptionPlan.toLowerCase() === filterTierForMerchants.toLowerCase();
    
    let matchesStatus = true;
    if (merchantStatusFilter !== 'all') {
      matchesStatus = m.paymentStatus.toLowerCase() === merchantStatusFilter.toLowerCase();
    }

    let matchesCountry = true;
    if (selectedSupermarketCountry !== 'All Countries') {
      const mc = getMerchantWithCountry(m);
      matchesCountry = mc.country === selectedSupermarketCountry;
    }

    const matchesSearch = m.businessName.toLowerCase().includes(merchantSearch.toLowerCase()) || 
                          m.email.toLowerCase().includes(merchantSearch.toLowerCase()) ||
                          m.ownerName.toLowerCase().includes(merchantSearch.toLowerCase());

    return matchesTier && matchesStatus && matchesSearch && matchesCountry;
  });

  // Filter user list
  const [userPlanFilter, setUserPlanFilter] = useState<string>('all');
  const [userStatusFilter, setUserStatusFilter] = useState<string>('all');
  const [userSearch, setUserSearch] = useState<string>('');

  const filteredUserList = userSubscribers.filter(u => {
    let matchesPlan = true;
    if (userPlanFilter !== 'all') {
      matchesPlan = u.plan.toLowerCase() === userPlanFilter.toLowerCase();
    }

    let matchesStatus = true;
    if (userStatusFilter !== 'all') {
      matchesStatus = u.paymentStatus.toLowerCase() === userStatusFilter.toLowerCase();
    }

    let matchesCountry = true;
    if (selectedUserCountry !== 'All Countries') {
      matchesCountry = u.country === selectedUserCountry;
    }

    const matchesSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
                          u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
                          u.country.toLowerCase().includes(userSearch.toLowerCase());

    return matchesPlan && matchesStatus && matchesSearch && matchesCountry;
  });

  // User payment statistics
  const userTotalSubscribed = userSubscribers.length;
  const userTotalPaidAmount = userSubscribers.reduce((acc, curr) => acc + curr.paidAmount, 0);
  const userTotalOutstanding = userSubscribers.reduce((acc, curr) => acc + curr.dueAmount, 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      
      {/* Upper Module Navigation: Switch between Supermarket or User Subscriptions */}
      <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 w-full xl:w-auto gap-1">
          <button
            onClick={() => setActiveTab('supermarket')}
            className={`px-4 py-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2.5 ${
              activeTab === 'supermarket'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
            }`}
          >
            <Store className="w-4 h-4 text-[#1E62EC]" />
            Supermarket Subscriptions
          </button>
          
          <button
            onClick={() => setActiveTab('user')}
            className={`px-4 py-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2.5 ${
              activeTab === 'user'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
            }`}
          >
            <Users className="w-4 h-4 text-purple-600" />
            User Subscriptions
          </button>
        </div>

        <div className="flex items-center gap-2.5 px-2">
          <button
            onClick={() => setShowHelpModal(true)}
            className="px-4 py-2 bg-white text-slate-600 hover:text-[#1E62EC] border border-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs"
          >
            <HelpCircle className="w-4 h-4 text-[#1E62EC]" />
            Need help?
          </button>

          <button
            onClick={() => setShowSettingsModal(true)}
            className="px-4 py-2 bg-white text-slate-600 border border-slate-200 hover:bg-blue-50/20 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs"
          >
            <Settings className="w-4 h-4 text-[#1E62EC]" />
            Settings
          </button>
        </div>
      </div>

      {/* ----------------- MODULE A: SUPERMARKET SUBSCRIPTION MANAGEMENT ----------------- */}
      {activeTab === 'supermarket' && (() => {
        const supermarketCountryStats = getSupermarketCountryData();
        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            
            {/* Supermarket Header & Geographic Report Unified Gradient Banner */}
            <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 p-6 md:p-8 rounded-3xl text-white shadow-md flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6 relative overflow-hidden">
              {/* Soft light bubbles inside */}
              <div className="absolute top-0 right-1/4 w-80 h-80 bg-white/10 rounded-full blur-[80px] pointer-events-none" />
              <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-indigo-500/20 rounded-full blur-[60px] pointer-events-none" />

              <div className="flex items-center gap-4 relative z-10">
                <div className="p-4 bg-white/15 backdrop-blur-md rounded-2xl border border-white/20 shadow-md flex-shrink-0">
                  <Store className="w-8 h-8 text-white animate-pulse" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl md:text-2xl font-black tracking-tight text-white">Supermarket Subscription Management</h2>
                    <span className="text-[10px] bg-white/20 text-white font-mono font-bold px-2 py-0.5 rounded">
                      Total Merchants: {merchants.length}
                    </span>
                  </div>
                  <p className="text-xs text-blue-100 font-medium max-w-xl leading-relaxed">
                    Manage supermarket subscription packages, track active/expired plans, and monitor billing metrics. Filter report downloads dynamically.
                  </p>
                </div>
              </div>

              {/* Geographic Country Dropdown & Actions Integrated Directly Inside Gradient Banner */}
              <div className="flex flex-col sm:flex-row sm:items-end gap-3 relative z-10 w-full lg:w-auto">
                <div className="flex-1 sm:flex-none">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-blue-100 block mb-1.5 pl-0.5">Geographic Filter</label>
                  <div className="relative">
                    <Globe className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={selectedSupermarketCountry}
                      onChange={(e) => setSelectedSupermarketCountry(e.target.value)}
                      className="pl-9 pr-8 py-2 bg-white text-slate-800 rounded-xl text-xs font-bold focus:outline-none appearance-none cursor-pointer shadow-sm min-w-[210px] border border-slate-200"
                    >
                      <option value="All Countries">🌍 All Countries (Global Overview)</option>
                      <option value="Qatar">🇶🇦 Qatar</option>
                      <option value="United Arab Emirates">🇦🇪 United Arab Emirates</option>
                      <option value="Saudi Arabia">🇸🇦 Saudi Arabia</option>
                      <option value="Oman">🇴🇲 Oman</option>
                      <option value="Kuwait">🇰🇼 Kuwait</option>
                      <option value="India">🇮🇳 India</option>
                      <option value="Pakistan">🇵🇰 Pakistan</option>
                      <option value="United States">🇺🇸 United States</option>
                      <option value="Canada">🇨🇦 Canada</option>
                      <option value="United Kingdom">🇬🇧 United Kingdom</option>
                      <option value="Japan">🇯🇵 Japan</option>
                      <option value="Brazil">🇧🇷 Brazil</option>
                      <option value="France">🇫🇷 France</option>
                    </select>
                    <ChevronRight className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none" />
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={handleDownloadSupermarketPDF}
                    className="flex-1 sm:flex-none px-4 py-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl text-xs font-extrabold shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Download PDF
                  </button>

                  <button
                    onClick={handleExportSupermarketCountryCSV}
                    className="flex-1 sm:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export to Excel
                  </button>
                </div>
              </div>
            </div>

            {/* Dynamic Localized Statistics Block - Compact High Contrast Design */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-2xs flex items-center gap-3.5 hover:shadow-xs transition-all">
                <div className="p-2.5 bg-blue-50 text-[#1E62EC] rounded-xl flex-shrink-0">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block truncate">Total Subscriptions Value</span>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-base md:text-lg font-black text-slate-900">
                      ${(supermarketCountryStats.totalPaid + supermarketCountryStats.totalDue).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center shrink-0">
                      ↑ 12%
                    </span>
                  </div>
                  <span className="text-[9px] font-semibold text-slate-400 block mt-0.5 truncate">Combined sales value</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-2xs flex items-center gap-3.5 hover:shadow-xs transition-all">
                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl flex-shrink-0">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block truncate">Total Collected Paid</span>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-base md:text-lg font-black text-emerald-600">
                      ${supermarketCountryStats.totalPaid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center shrink-0">
                      ↑ 8%
                    </span>
                  </div>
                  <span className="text-[9px] font-semibold text-slate-400 block mt-0.5 truncate">Revenue settled to date</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-2xs flex items-center gap-3.5 hover:shadow-xs transition-all">
                <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl flex-shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block truncate">Total Outstanding Due</span>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-base md:text-lg font-black text-rose-600">
                      ${supermarketCountryStats.totalDue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-[9px] font-extrabold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded flex items-center shrink-0">
                      ↓ 5%
                    </span>
                  </div>
                  <span className="text-[9px] font-semibold text-slate-400 block mt-0.5 truncate">Owed dues outstanding</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-2xs flex items-center gap-3.5 hover:shadow-xs transition-all">
                <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl flex-shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block truncate">Active / Expired Stores</span>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-base md:text-lg font-black text-slate-900">
                      {supermarketCountryStats.activeCount} / {supermarketCountryStats.expiredCount}
                    </span>
                    <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center shrink-0">
                      ↑ 20%
                    </span>
                  </div>
                  <span className="text-[9px] font-semibold text-slate-400 block mt-0.5 truncate">Segment count for {selectedSupermarketCountry}</span>
                </div>
              </div>
            </div>

          {/* Optimized compact pricing cards with "Package Edit" option */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {plans.map((pkg) => {
              const count = merchants.filter(m => m.subscriptionPlan.toLowerCase() === pkg.name.toLowerCase()).length;
              
              // Custom dynamic classes
              const isBasic = pkg.name === 'Basic';
              const isPro = pkg.name === 'Professional';
              const isEnt = pkg.name === 'Enterprise';

              return (
                <div 
                  key={pkg.id} 
                  className={`rounded-2xl bg-white p-4 border transition-all flex flex-col justify-between relative overflow-hidden ${
                    isPro 
                      ? 'border-purple-500 ring-2 ring-purple-100 shadow-md' 
                      : 'border-slate-200 shadow-2xs hover:border-slate-300'
                  }`}
                >
                  {isPro && (
                    <div className="absolute top-0 right-0 bg-purple-600 text-white text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-bl-lg">
                      Popular Tier
                    </div>
                  )}

                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-full ${
                          isBasic ? 'bg-blue-50 text-blue-600' : isPro ? 'bg-purple-50 text-purple-600' : 'bg-pink-50 text-pink-600'
                        }`}>
                          {isBasic ? <Clock className="w-4 h-4" /> : isPro ? <ShieldCheck className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                          isEnt ? 'bg-pink-50 text-pink-700 border border-pink-100' : isPro ? 'bg-purple-50 text-purple-700 border border-purple-100' : 'bg-blue-50 text-[#1E62EC] border border-blue-100'
                        }`}>
                          {pkg.name} Tier
                        </span>
                      </div>
                      
                      <button
                        onClick={() => handleOpenEditPackage(pkg)}
                        className="text-[10px] font-bold text-slate-500 hover:text-[#1E62EC] flex items-center gap-1 bg-slate-50 hover:bg-blue-50 px-2 py-1 rounded-md transition-colors"
                      >
                        <Edit3 className="w-3 h-3" /> Edit Package
                      </button>
                    </div>

                    <div className="flex items-baseline gap-0.5">
                      <span className={`text-2xl font-black ${isPro ? 'text-purple-700' : isEnt ? 'text-pink-700' : 'text-slate-900'}`}>
                        {formatMoney(pkg.pricePerMonth, settings.currencySymbol)}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">/ month</span>
                    </div>

                    {/* Limits */}
                    <div className="py-2.5 px-3 bg-slate-50/60 rounded-xl space-y-1.5 border border-slate-100">
                      <div className="flex justify-between text-[11px] text-slate-600">
                        <span className="font-semibold">Max Stores:</span>
                        <span className="font-bold text-slate-900">{pkg.maxStores}</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-600">
                        <span className="font-semibold">Max Branches:</span>
                        <span className="font-bold text-slate-900">{pkg.maxBranches}</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-600">
                        <span className="font-semibold">Max Flyers:</span>
                        <span className="font-bold text-slate-900">{pkg.maxFlyers}</span>
                      </div>
                    </div>

                    {/* Features List */}
                    <div className="space-y-1.5 pt-1">
                      {pkg.features.slice(0, 4).map((f, i) => (
                        <div key={i} className="flex items-center gap-2 text-[11px] text-slate-600">
                          <Check className={`w-3.5 h-3.5 shrink-0 ${isBasic ? 'text-blue-600' : isPro ? 'text-purple-600' : 'text-pink-600'}`} />
                          <span className="truncate">{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Active merchants:</span>
                    <span className={`font-extrabold px-2 py-0.5 rounded-md ${
                      isBasic ? 'text-blue-600 bg-blue-50' : isPro ? 'text-purple-600 bg-purple-50' : 'text-pink-600 bg-pink-50'
                    }`}>
                      {count}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Country-wise analysis stats */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="w-4 h-4 text-[#1E62EC]" />
              <h3 className="text-sm font-black text-slate-900">Country-wise Subscriptions & Revenue Metrics</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {countryStats.map((item) => (
                <div key={item.country} className="p-3 bg-slate-50/55 border border-slate-150 rounded-2xl flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-xs font-black text-slate-900">{item.country}</span>
                    <div className="flex gap-2 text-[10px] text-slate-500 font-bold">
                      <span>Merchants: {item.count}</span>
                      <span>•</span>
                      <span className="text-emerald-600">Paid: {item.paid}</span>
                      <span>•</span>
                      <span className="text-amber-600">Due: {item.due}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">Revenue</span>
                    <span className="text-xs font-black text-[#1E62EC] bg-blue-50 px-2 py-0.5 rounded-md">${item.totalRev}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Supermarket Subscribers and Filters Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-black text-slate-900">Merchants Billing Registry</h3>
                <p className="text-xs text-slate-500 font-medium">Extend merchant validity, alter plans, and manage platform dues.</p>
              </div>

              {/* Advanced search and filters */}
              <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
                <div className="relative flex-1 md:flex-none">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search stores..."
                    value={merchantSearch}
                    onChange={e => setMerchantSearch(e.target.value)}
                    className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none w-full md:w-48 text-slate-900"
                  />
                </div>

                <select
                  value={merchantStatusFilter}
                  onChange={e => setMerchantStatusFilter(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none text-slate-800"
                >
                  <option value="all">All Statuses</option>
                  <option value="paid">Paid</option>
                  <option value="due">Due</option>
                  <option value="overdue">Overdue</option>
                  <option value="pending">Pending</option>
                </select>

                {filterTierForMerchants && (
                  <button
                    onClick={() => setFilterTierForMerchants(null)}
                    className="px-3 py-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold rounded-xl flex items-center gap-1 transition-colors"
                  >
                    Reset Tier Filter <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    <th className="p-4 pl-6">Supermarket / Merchant</th>
                    <th className="p-4">Active Plan</th>
                    <th className="p-4">Paid To Date</th>
                    <th className="p-4">Outstanding Due</th>
                    <th className="p-4">Validity End</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 pr-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                  {filteredMerchantsList.map(m => (
                    <tr key={m.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="p-4 pl-6 font-bold text-slate-900 flex items-center gap-3">
                        <img src={m.logo} alt={m.businessName} className="w-8 h-8 rounded-xl object-cover border border-slate-200" />
                        <div>
                          <div className="font-extrabold text-slate-900">{m.businessName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{m.email}</div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full font-extrabold text-[11px] inline-block ${
                          m.subscriptionPlan === 'Enterprise'
                            ? 'bg-purple-100 text-purple-700'
                            : m.subscriptionPlan === 'Professional'
                            ? 'bg-blue-100 text-[#1E62EC]'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {m.subscriptionPlan}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-emerald-600">{formatMoney(m.paidAmount, settings.currencySymbol)}</td>
                      <td className="p-4 font-bold text-amber-600">{formatMoney(m.dueAmount, settings.currencySymbol)}</td>
                      <td className="p-4 text-slate-500 font-bold">{m.subscriptionEnd}</td>
                      <td className="p-4">
                        <StatusBadge status={m.paymentStatus} size="sm" />
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <button
                          onClick={() => handleOpenEdit(m)}
                          className="px-3 py-1.5 bg-blue-50 text-[#1E62EC] hover:bg-[#1E62EC] hover:text-white rounded-xl text-xs font-bold transition-all ml-auto flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Adjust Plan
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredMerchantsList.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400 font-medium">
                        No supermarkets found with matching filter options.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          </div>
        );
      })()}

      {/* ----------------- MODULE B: USER (CONSUMER) SUBSCRIPTION MANAGEMENT ----------------- */}
      {activeTab === 'user' && (() => {
        const getCountryFlag = (country: string) => {
          const flags: Record<string, string> = {
            'Qatar': '🇶🇦',
            'United Arab Emirates': '🇦🇪',
            'Saudi Arabia': '🇸🇦',
            'Oman': '🇴🇲',
            'Kuwait': '🇰🇼',
            'India': '🇮🇳',
            'Pakistan': '🇵🇰',
            'United States': '🇺🇸',
            'Canada': '🇨🇦',
            'United Kingdom': '🇬🇧',
            'Japan': '🇯🇵',
            'Brazil': '🇧🇷',
            'France': '🇫🇷'
          };
          return flags[country] || '🌐';
        };

        const userCountryStats = getUserCountryData();
        const userCountrySummaryStats = getUserCountryStats();

        // Filtered user list
        const filteredUserList = userCountryStats.records.filter(user => {
          const matchesSearch = user.name.toLowerCase().includes(userSearch.toLowerCase()) || 
                                user.email.toLowerCase().includes(userSearch.toLowerCase());
          const matchesPlan = userPlanFilter === 'all' || user.plan.toLowerCase().includes(userPlanFilter.toLowerCase()) || user.packageType.toLowerCase().includes(userPlanFilter.toLowerCase());
          const matchesStatus = userStatusFilter === 'all' || user.paymentStatus.toLowerCase() === userStatusFilter.toLowerCase();

          return matchesSearch && matchesPlan && matchesStatus;
        });

        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            
            {/* User Header & Geographic Report Unified Gradient Banner */}
            <div className="bg-gradient-to-r from-purple-700 via-indigo-600 to-blue-600 p-6 md:p-8 rounded-3xl text-white shadow-md flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6 relative overflow-hidden">
              {/* Soft light bubbles inside */}
              <div className="absolute top-0 right-1/4 w-80 h-80 bg-white/10 rounded-full blur-[80px] pointer-events-none" />
              <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-purple-500/20 rounded-full blur-[60px] pointer-events-none" />

              <div className="flex items-center gap-4 relative z-10">
                <div className="p-4 bg-white/15 backdrop-blur-md rounded-2xl border border-white/20 shadow-md flex-shrink-0">
                  <Users className="w-8 h-8 text-white animate-pulse" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl md:text-2xl font-black tracking-tight text-white">User Subscription Management</h2>
                    <span className="text-[10px] bg-white/20 text-white font-mono font-bold px-2 py-0.5 rounded">
                      Subscribers: {userSubscribers.length}
                    </span>
                  </div>
                  <p className="text-xs text-purple-100 font-medium max-w-xl leading-relaxed">
                    Manage consumer premium membership tiers, adjust billing dues, and review subscriber details. Filter and download geographic reports.
                  </p>
                </div>
              </div>

              {/* Geographic Country Dropdown & Actions Integrated Directly Inside Gradient Banner */}
              <div className="flex flex-col sm:flex-row sm:items-end gap-3 relative z-10 w-full lg:w-auto">
                <div className="flex-1 sm:flex-none">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-purple-100 block mb-1.5 pl-0.5">Geographic Filter</label>
                  <div className="relative">
                    <Globe className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={selectedUserCountry}
                      onChange={(e) => setSelectedUserCountry(e.target.value)}
                      className="pl-9 pr-8 py-2 bg-white text-slate-800 rounded-xl text-xs font-bold focus:outline-none appearance-none cursor-pointer shadow-sm min-w-[210px] border border-slate-200"
                    >
                      <option value="All Countries">🌍 All Countries (Global Overview)</option>
                      <option value="Qatar">🇶🇦 Qatar</option>
                      <option value="United Arab Emirates">🇦🇪 United Arab Emirates</option>
                      <option value="Saudi Arabia">🇸🇦 Saudi Arabia</option>
                      <option value="Oman">🇴🇲 Oman</option>
                      <option value="Kuwait">🇰🇼 Kuwait</option>
                      <option value="India">🇮🇳 India</option>
                      <option value="Pakistan">🇵🇰 Pakistan</option>
                      <option value="United States">🇺🇸 United States</option>
                      <option value="Canada">🇨🇦 Canada</option>
                      <option value="United Kingdom">🇬🇧 United Kingdom</option>
                      <option value="Japan">🇯🇵 Japan</option>
                      <option value="Brazil">🇧🇷 Brazil</option>
                      <option value="France">🇫🇷 France</option>
                    </select>
                    <ChevronRight className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none" />
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={handleDownloadUserPDF}
                    className="flex-1 sm:flex-none px-4 py-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl text-xs font-extrabold shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Download PDF
                  </button>

                  <button
                    onClick={handleExportUserCountryCSV}
                    className="flex-1 sm:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export to Excel
                  </button>
                </div>
              </div>
            </div>

            {/* Dynamic Localized Statistics Block - Ultra High Visibility UI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Card 1: Total Subscriptions Value */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex items-center gap-4 relative overflow-hidden group">
                <div className="w-1.5 h-full bg-blue-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
                <div className="p-3.5 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl shadow-md shadow-blue-500/20 shrink-0 group-hover:scale-105 transition-transform">
                  <CreditCard className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider block truncate">Total Subscriptions Value</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-xl lg:text-2xl font-black text-slate-900 tracking-tight">
                      ${userCountryStats.totalPaid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full flex items-center shrink-0">
                      ↑ 15%
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 block mt-0.5 truncate">Total sales value ({selectedUserCountry})</span>
                </div>
              </div>

              {/* Card 2: Total Collected Paid */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex items-center gap-4 relative overflow-hidden group">
                <div className="w-1.5 h-full bg-emerald-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
                <div className="p-3.5 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-2xl shadow-md shadow-emerald-500/20 shrink-0 group-hover:scale-105 transition-transform">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider block truncate">Total Collected Paid</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-xl lg:text-2xl font-black text-emerald-600 tracking-tight">
                      ${userCountryStats.totalPaid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full flex items-center shrink-0">
                      ↑ 10%
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 block mt-0.5 truncate">Total paid revenue collected</span>
                </div>
              </div>

              {/* Card 3: Package Selection Split */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex items-center gap-4 relative overflow-hidden group">
                <div className="w-1.5 h-full bg-purple-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
                <div className="p-3.5 bg-gradient-to-br from-purple-500 to-pink-600 text-white rounded-2xl shadow-md shadow-purple-500/20 shrink-0 group-hover:scale-105 transition-transform">
                  <Calendar className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider block truncate">Package Selection Split</span>
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-black bg-purple-100 text-purple-800 border border-purple-200 shadow-2xs">
                      {userCountryStats.yearlyCount} 1-Year
                    </span>
                    <span className="px-2.5 py-1 rounded-lg text-xs font-black bg-blue-100 text-blue-800 border border-blue-200 shadow-2xs">
                      {userCountryStats.sixMonthCount} 6-Month
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 block mt-1 truncate">Active duration packages</span>
                </div>
              </div>

              {/* Card 4: Active Subscribers */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex items-center gap-4 relative overflow-hidden group">
                <div className="w-1.5 h-full bg-violet-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
                <div className="p-3.5 bg-gradient-to-br from-violet-500 to-indigo-600 text-white rounded-2xl shadow-md shadow-violet-500/20 shrink-0 group-hover:scale-105 transition-transform">
                  <Users className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider block truncate">Active Subscribers</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-xl lg:text-2xl font-black text-slate-900 tracking-tight">
                      {userCountryStats.activeCount}
                    </span>
                    <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full flex items-center shrink-0">
                      Active
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 block mt-0.5 truncate">Subscribers in {selectedUserCountry}</span>
                </div>
              </div>
            </div>

            {/* User Subscription Package Cards - High Visibility Design */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch my-3">
              {userPackages.map((pkg) => {
                const subscriberCount = userSubscribers.filter(u => u.packageType === pkg.name || u.plan === pkg.name).length;
                const isYearly = pkg.name.toLowerCase().includes('year') || pkg.name.toLowerCase().includes('1-year');

                return (
                  <div 
                    key={pkg.id} 
                    className={`rounded-3xl p-6 border-2 transition-all flex flex-col justify-between relative overflow-hidden ${
                      isYearly 
                        ? 'bg-gradient-to-br from-purple-50/70 via-white to-indigo-50/40 border-purple-500 shadow-xl shadow-purple-100/80 hover:shadow-2xl' 
                        : 'bg-gradient-to-br from-blue-50/70 via-white to-cyan-50/40 border-blue-500 shadow-xl shadow-blue-100/80 hover:shadow-2xl'
                    }`}
                  >
                    <div className={`absolute top-0 right-0 text-white text-[9px] font-black uppercase tracking-widest px-4 py-1.5 rounded-bl-2xl shadow-sm ${
                      isYearly ? 'bg-gradient-to-r from-purple-600 to-indigo-600' : 'bg-gradient-to-r from-blue-600 to-cyan-600'
                    }`}>
                      {isYearly ? '🌟 Most Popular (1-Year)' : '⚡ 6-Month Package'}
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-2.5">
                          <div className={`p-2.5 rounded-2xl shadow-xs ${
                            isYearly ? 'bg-purple-600 text-white' : 'bg-blue-600 text-white'
                          }`}>
                            {isYearly ? <ShieldCheck className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                          </div>
                          <div>
                            <span className={`text-xs font-black uppercase tracking-wider px-3 py-1 rounded-xl ${
                              isYearly ? 'bg-purple-100 text-purple-900 border border-purple-300/80' : 'bg-blue-100 text-blue-900 border border-blue-300/80'
                            }`}>
                              {pkg.name}
                            </span>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => handleOpenEditUserPackage(pkg)}
                          className="text-xs font-black text-slate-600 hover:text-purple-700 flex items-center gap-1.5 bg-white border border-slate-200 hover:border-purple-300 px-3 py-1.5 rounded-xl shadow-2xs hover:shadow-xs transition-all mr-28"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-purple-600" /> Edit Package
                        </button>
                      </div>

                      <div className="flex items-baseline gap-2 pt-2 border-t border-slate-200/60">
                        <span className={`text-3xl lg:text-4xl font-black tracking-tight ${isYearly ? 'text-purple-900' : 'text-blue-900'}`}>
                          {formatMoney(pkg.pricePerMonth, settings.currencySymbol)}
                        </span>
                        <span className="text-xs text-slate-500 font-extrabold">
                          / month ({isYearly ? `billed annually at ${formatMoney(71.88, settings.currencySymbol, 2)}/yr` : `billed bi-annually at ${formatMoney(35.94, settings.currencySymbol, 2)}/6mo`})
                        </span>
                      </div>

                      {/* Package Specs */}
                      <div className="py-3 px-4 bg-white/90 rounded-2xl space-y-2 border border-slate-200/80 shadow-2xs">
                        <div className="flex justify-between items-center text-xs text-slate-700">
                          <span className="font-extrabold">Max Saved Flyers:</span>
                          <span className="font-black text-slate-900 px-2.5 py-0.5 rounded-lg bg-slate-100 border border-slate-200">{pkg.maxSavedFlyers}</span>
                        </div>
                      </div>

                      {/* Features List */}
                      <div className="space-y-2 pt-1">
                        {pkg.features.map((f, i) => (
                          <div key={i} className="flex items-center gap-2.5 text-xs font-bold text-slate-700">
                            <div className={`p-1 rounded-full shrink-0 ${isYearly ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </div>
                            <span className="truncate">{f}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-extrabold uppercase tracking-wide text-[10px]">Active Subscribers:</span>
                      <span className={`font-black px-3 py-1 rounded-xl text-xs shadow-2xs ${
                        isYearly 
                          ? 'text-purple-900 bg-purple-100 border border-purple-300' 
                          : 'text-blue-900 bg-blue-100 border border-blue-300'
                      }`}>
                        👥 {subscriberCount} Active Users
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* User Country-wise analysis stats */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-purple-100 text-purple-700 rounded-xl">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900">Country-wise Consumer Subscriptions & Revenue Metrics</h3>
                    <p className="text-[11px] text-slate-500 font-medium">Global country breakdown showing active paid revenue and package choices</p>
                  </div>
                </div>
                <span className="text-[11px] font-extrabold text-purple-800 bg-purple-50 px-3 py-1 rounded-full border border-purple-200 shrink-0">
                  {userCountrySummaryStats.length} Regions Active
                </span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {userCountrySummaryStats.map((item) => {
                  const flag = getCountryFlag(item.country);
                  return (
                    <div 
                      key={item.country} 
                      className="p-3.5 bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-purple-200 rounded-2xl flex items-center justify-between transition-all shadow-2xs hover:shadow-xs group"
                    >
                      <div className="space-y-1.5 min-w-0 flex-1 pr-2">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{flag}</span>
                          <span className="text-xs font-black text-slate-900 truncate">{item.country}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] font-extrabold flex-wrap">
                          <span className="text-slate-600 bg-white border border-slate-200 px-1.5 py-0.5 rounded-md">
                            Users: {item.count}
                          </span>
                          <span className="text-purple-700 bg-purple-50 border border-purple-200 px-1.5 py-0.5 rounded-md">
                            1-Yr: {item.yearly}
                          </span>
                          <span className="text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded-md">
                            6-Mo: {item.sixMonth}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[9px] text-slate-400 block font-black uppercase tracking-wider font-mono">Paid Revenue</span>
                        <span className="text-xs font-black text-emerald-800 bg-emerald-100 border border-emerald-300 px-2.5 py-1 rounded-xl inline-block mt-0.5 shadow-2xs">
                          ${item.totalRev.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* User Subscriptions List Table */}
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md overflow-hidden">
              <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-purple-50/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-purple-600" />
                    <h3 className="text-base font-black text-slate-900">User Subscription Directory</h3>
                  </div>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Manage consumer user accounts, view active package durations, and update subscription renewals.
                  </p>
                </div>

                {/* Filter controls */}
                <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
                  <div className="relative flex-1 md:flex-none">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search user name or email..."
                      value={userSearch}
                      onChange={e => setUserSearch(e.target.value)}
                      className="pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 w-full md:w-56 text-slate-900 shadow-2xs"
                    />
                  </div>

                  <select
                    value={userPlanFilter}
                    onChange={e => setUserPlanFilter(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:border-purple-500 text-slate-800 shadow-2xs cursor-pointer"
                  >
                    <option value="all">All Packages</option>
                    <option value="1-year package">1-Year Package</option>
                    <option value="6-month package">6-Month Package</option>
                  </select>

                  <select
                    value={userStatusFilter}
                    onChange={e => setUserStatusFilter(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:border-purple-500 text-slate-800 shadow-2xs cursor-pointer"
                  >
                    <option value="all">All Statuses</option>
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-900 text-[10px] font-black uppercase tracking-wider text-slate-300">
                      <th className="p-4 pl-6">Consumer User</th>
                      <th className="p-4">Region</th>
                      <th className="p-4">Package Plan</th>
                      <th className="p-4">Total Paid</th>
                      <th className="p-4">Selected Package</th>
                      <th className="p-4">Next Renewal</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 pr-6 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                    {filteredUserList.map((user) => {
                      const userInitial = user.name ? user.name.charAt(0).toUpperCase() : 'U';
                      const flag = getCountryFlag(user.country);
                      return (
                        <tr key={user.id} className="hover:bg-purple-50/30 transition-colors">
                          <td className="p-4 pl-6 font-bold text-slate-900">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs">
                                {userInitial}
                              </div>
                              <div className="min-w-0">
                                <div className="font-black text-slate-900 text-xs">{user.name}</div>
                                <div className="text-[10px] text-slate-400 font-mono truncate">{user.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 font-bold text-slate-700">
                            <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200/80 w-fit">
                              <span className="text-sm">{flag}</span>
                              <span className="text-[11px] font-black text-slate-800">{user.country}</span>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="px-3 py-1 rounded-xl font-black text-[11px] bg-purple-100 text-purple-900 border border-purple-200 inline-block shadow-2xs">
                              {user.plan}
                            </span>
                          </td>
                          <td className="p-4 font-black text-emerald-700 text-xs">
                            {formatMoney(user.paidAmount, settings.currencySymbol, 2)}
                          </td>
                          <td className="p-4">
                            <span className={`px-3 py-1 rounded-xl font-black text-[11px] inline-block shadow-2xs ${
                              user.packageType === '1-Year Package'
                                ? 'bg-purple-600 text-white border border-purple-700'
                                : 'bg-blue-600 text-white border border-blue-700'
                            }`}>
                              {user.packageType || '1-Year Package'}
                            </span>
                          </td>
                          <td className="p-4 text-slate-600 font-extrabold font-mono text-[11px]">
                            📅 {user.expiryDate}
                          </td>
                          <td className="p-4">
                            <StatusBadge status={user.paymentStatus} size="sm" />
                          </td>
                          <td className="p-4 pr-6 text-right">
                            <button
                              onClick={() => handleOpenEditUserSub(user)}
                              className="px-3.5 py-1.5 bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white border border-purple-200 hover:border-purple-600 rounded-xl text-xs font-black transition-all ml-auto flex items-center gap-1.5 shadow-2xs hover:shadow-xs active:scale-95"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Modify Package
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredUserList.length === 0 && (
                      <tr>
                        <td colSpan={8} className="p-10 text-center text-slate-400 font-extrabold text-xs">
                          No consumer users found with matching search criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        );
      })()}

      {/* SUPERMARKET PACKAGE EDIT MODAL */}
      {selectedPackageToEdit && (
        <Modal
          isOpen={!!selectedPackageToEdit}
          onClose={() => setSelectedPackageToEdit(null)}
          title={`Edit Subscription Package: ${selectedPackageToEdit.name}`}
        >
          <form onSubmit={handleSavePackageChange} className="space-y-4 text-xs font-semibold text-slate-700">
            <div>
              <label className="block font-bold text-slate-900 mb-1">Pricing per Month ($) *</label>
              <input
                type="number"
                required
                value={editPackagePrice}
                onChange={e => setEditPackagePrice(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block font-bold text-slate-900 mb-1">Max Stores *</label>
                <input
                  type="number"
                  required
                  value={editPackageStores}
                  onChange={e => setEditPackageStores(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-900 mb-1">Max Branches *</label>
                <input
                  type="number"
                  required
                  value={editPackageBranches}
                  onChange={e => setEditPackageBranches(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-900 mb-1">Max Flyers *</label>
                <input
                  type="number"
                  required
                  value={editPackageFlyers}
                  onChange={e => setEditPackageFlyers(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-900 mb-1">Package Features (Comma separated) *</label>
              <textarea
                rows={3}
                required
                value={editPackageFeatures}
                onChange={e => setEditPackageFeatures(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-xs leading-relaxed"
                placeholder="Feature 1, Feature 2, Feature 3"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col-reverse sm:flex-row justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setSelectedPackageToEdit(null)}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-slate-100 text-slate-700 rounded-xl font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto px-5 py-2.5 sm:py-2 bg-[#1E62EC] text-white rounded-xl font-black hover:bg-blue-700 shadow-xs"
              >
                Save Package Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* USER PACKAGE EDIT MODAL */}
      {selectedUserPkgToEdit && (
        <Modal
          isOpen={!!selectedUserPkgToEdit}
          onClose={() => setSelectedUserPkgToEdit(null)}
          title={`Edit Consumer Package: ${selectedUserPkgToEdit.name}`}
        >
          <form onSubmit={handleSaveUserPackageChange} className="space-y-4 text-xs font-semibold text-slate-700">
            <div>
              <label className="block font-bold text-slate-900 mb-1">Pricing per Month ($) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={editUserPkgPrice}
                onChange={e => setEditUserPkgPrice(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-900 mb-1">Max Saved Flyers Limit (or 'Unlimited') *</label>
              <input
                type="text"
                required
                value={editUserPkgSavedLimit}
                onChange={e => setEditUserPkgSavedLimit(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-900 mb-1">Package Features (Comma separated) *</label>
              <textarea
                rows={3}
                required
                value={editUserPkgFeatures}
                onChange={e => setEditUserPkgFeatures(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-xs leading-relaxed"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col-reverse sm:flex-row justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedUserPkgToEdit(null)}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-slate-100 text-slate-700 rounded-xl font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto px-5 py-2.5 sm:py-2 bg-purple-600 text-white rounded-xl font-black hover:bg-purple-750 shadow-xs"
              >
                Save Consumer Package
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* SUPERMARKET ASSIGNMENT EDIT MODAL */}
      {selectedMerchant && (
        <Modal
          isOpen={!!selectedMerchant}
          onClose={() => setSelectedMerchant(null)}
          title={`Adjust Plan Assignment: ${selectedMerchant.businessName}`}
        >
          <form onSubmit={handleSavePlanChange} className="space-y-4 text-xs font-semibold">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Subscription Plan Tier *</label>
              <select
                value={newTier}
                onChange={e => setNewTier(e.target.value as SubscriptionPlanTier)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
              >
                {plans.map(p => (
                  <option key={p.id} value={p.name}>
                    {p.name} Tier ({formatMoney(p.pricePerMonth, settings.currencySymbol)}/month)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">New Validity Renewal Date *</label>
              <input
                type="date"
                required
                value={newEndDate}
                onChange={e => setNewEndDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col-reverse sm:flex-row justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedMerchant(null)}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-slate-100 text-slate-700 rounded-xl font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto px-5 py-2.5 sm:py-2 bg-[#1E62EC] text-white rounded-xl font-black hover:bg-blue-700 shadow-xs"
              >
                Save Plan Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* USER INDIVIDUAL SUB EDIT MODAL */}
      {selectedUserSub && (
        <Modal
          isOpen={!!selectedUserSub}
          onClose={() => setSelectedUserSub(null)}
          title={`Modify Subscription: ${selectedUserSub.name}`}
        >
          <form onSubmit={handleSaveUserSubChange} className="space-y-4 text-xs font-semibold">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Package Membership Plan *</label>
              <select
                value={editUserSubPlan}
                onChange={e => setEditUserSubPlan(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
              >
                {userPackages.map(p => (
                  <option key={p.id} value={p.name}>
                    {p.name} ({formatMoney(p.pricePerMonth, settings.currencySymbol)}/month)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Selected Package Duration *</label>
              <select
                value={editUserSubPackageType}
                onChange={e => setEditUserSubPackageType(e.target.value as '1-Year Package' | '6-Month Package')}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
              >
                <option value="1-Year Package">1-Year Package</option>
                <option value="6-Month Package">6-Month Package</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Next Renewal Date *</label>
              <input
                type="date"
                required
                value={editUserSubExpiry}
                onChange={e => setEditUserSubExpiry(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Payment Status *</label>
              <select
                value={editUserSubStatus}
                onChange={e => setEditUserSubStatus(e.target.value as PaymentStatus)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col-reverse sm:flex-row justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedUserSub(null)}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-slate-100 text-slate-700 rounded-xl font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto px-5 py-2.5 sm:py-2 bg-purple-600 text-white rounded-xl font-black hover:bg-purple-750 shadow-xs"
              >
                Save Subscriber Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Global settings modal */}
      {showSettingsModal && (
        <Modal
          isOpen={showSettingsModal}
          onClose={() => setShowSettingsModal(false)}
          title="Global Subscription System Settings"
        >
          <div className="space-y-4 text-xs font-semibold text-slate-700">
            <div className="p-4 bg-blue-50/80 border border-blue-200 rounded-2xl text-slate-700 space-y-1.5">
              <h4 className="font-bold text-slate-900">Platform Settings Panel</h4>
              <p className="text-[11px] text-slate-600 leading-relaxed">Configure grace periods, billing reminders, tax processing, and self-registration permissions for merchant accounts.</p>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-slate-900">Dues Grace Period (Days)</label>
              <input type="number" defaultValue={7} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900" />
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-slate-900">Platform Processing Fee (%)</label>
              <input type="number" defaultValue={0} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900" />
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-slate-100 text-slate-700 rounded-xl font-bold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSettingsModal(false);
                  addToast('success', 'Global subscription configuration updated.');
                }}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-[#1E62EC] text-white rounded-xl font-black"
              >
                Save System Settings
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Help Modal */}
      {showHelpModal && (
        <Modal
          isOpen={showHelpModal}
          onClose={() => setShowHelpModal(false)}
          title="Super Admin Subscriptions Help Panel"
        >
          <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
            <p>This panel hosts the dual subscription sub-modules for managing both supermarket platforms and user plans:</p>
            <ul className="list-disc pl-5 space-y-1 font-bold">
              <li><strong>Package Editing:</strong> Click <strong className="text-[#1E62EC]">Edit Package</strong> on any card to update limits, price per month, or features in real-time.</li>
              <li><strong>Supermarkets vs Users:</strong> Seamlessly toggle tabs at the top to configure merchant stores or general consumers respectively.</li>
              <li><strong>Dues & Billing:</strong> Click any merchant's action button to manually settle invoices or modify valid expiry dates.</li>
            </ul>
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowHelpModal(false)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold"
              >
                Understood
              </button>
            </div>
          </div>
        </Modal>
      )}

    </div>
  );
};
