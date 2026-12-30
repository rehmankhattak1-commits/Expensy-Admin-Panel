import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Category } from '../../types';
import { Modal } from '../common/Modal';
import {
  Tags,
  Plus,
  Edit3,
  Trash2,
  Folder,
  Sparkles,
  Search,
  Check,
  ShoppingBag,
  Apple,
  Smartphone,
  Shirt,
  Utensils,
  Tv,
  Car,
  Gift,
  Home,
  Heart,
  Zap,
  Tag,
  Package,
  Coffee,
  Gem,
  Layers,
  FileText,
  TrendingUp,
  Copy,
  ArrowUpDown,
  Download,
  Footprints,
  HeartPulse,
  Hammer,
  Trophy,
  Sprout,
  Factory,
  Globe
} from 'lucide-react';

const AVAILABLE_ICONS = [
  { id: 'Smartphone', label: 'Electronics', icon: Smartphone },
  { id: 'Tv', label: 'Appliances', icon: Tv },
  { id: 'Shirt', label: 'Apparel', icon: Shirt },
  { id: 'Footprints', label: 'Footwear', icon: Footprints },
  { id: 'Sparkles', label: 'Beauty', icon: Sparkles },
  { id: 'HeartPulse', label: 'Health', icon: HeartPulse },
  { id: 'ShoppingBag', label: 'Grocery', icon: ShoppingBag },
  { id: 'Home', label: 'Home & Kitchen', icon: Home },
  { id: 'Hammer', label: 'Hardware', icon: Hammer },
  { id: 'Car', label: 'Automotive', icon: Car },
  { id: 'Package', label: 'Packaging', icon: Package },
  { id: 'Trophy', label: 'Sports & Toys', icon: Trophy },
  { id: 'Sprout', label: 'Agri & Pets', icon: Sprout },
  { id: 'Factory', label: 'Industrial', icon: Factory },
  { id: 'Apple', label: 'Fresh Food', icon: Apple },
  { id: 'Utensils', label: 'Dining', icon: Utensils },
  { id: 'Gift', label: 'Gifts', icon: Gift },
  { id: 'Zap', label: 'Flash Deals', icon: Zap },
  { id: 'Tag', label: 'Promotions', icon: Tag },
  { id: 'Coffee', label: 'Cafe & Drinks', icon: Coffee },
  { id: 'Gem', label: 'Luxury', icon: Gem },
];

const COLOR_THEMES = [
  { id: 'purple', name: 'Primary Blue', bg: 'bg-[#4285F4]', bgLight: 'bg-blue-50', text: 'text-[#4285F4]', border: 'border-blue-200', ring: 'ring-[#4285F4]', hex: '#4285F4' },
  { id: 'indigo', name: 'Indigo', bg: 'bg-indigo-500', bgLight: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200', ring: 'ring-indigo-500', hex: '#6366f1' },
  { id: 'emerald', name: 'Emerald', bg: 'bg-emerald-500', bgLight: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200', ring: 'ring-emerald-500', hex: '#10b981' },
  { id: 'amber', name: 'Amber', bg: 'bg-amber-500', bgLight: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200', ring: 'ring-amber-500', hex: '#f59e0b' },
  { id: 'rose', name: 'Rose', bg: 'bg-rose-500', bgLight: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-200', ring: 'ring-rose-500', hex: '#f43f5e' },
  { id: 'blue', name: 'Blue', bg: 'bg-blue-500', bgLight: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200', ring: 'ring-blue-500', hex: '#3b82f6' },
  { id: 'cyan', name: 'Cyan', bg: 'bg-cyan-500', bgLight: 'bg-cyan-50', text: 'text-cyan-600', border: 'border-cyan-200', ring: 'ring-cyan-500', hex: '#06b6d4' },
  { id: 'orange', name: 'Orange', bg: 'bg-orange-500', bgLight: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-200', ring: 'ring-orange-500', hex: '#f97316' },
];

const PRESET_TEMPLATES = [
  { name: 'Consumer Electronics', icon: 'Smartphone', color: 'indigo', description: 'Smartphones, laptops, audio, wearables, and personal electronics' },
  { name: 'Home Appliances', icon: 'Tv', color: 'blue', description: 'TVs, refrigerators, washing machines, air conditioners, and small appliances' },
  { name: 'Apparel & Fashion', icon: 'Shirt', color: 'rose', description: 'Men, women, and kids clothing, seasonal wear, and fashion collections' },
  { name: 'Footwear & Accessories', icon: 'Footprints', color: 'purple', description: 'Shoes, sneakers, sandals, bags, belts, watches, and jewelry' },
  { name: 'Beauty & Personal Care', icon: 'Sparkles', color: 'rose', description: 'Skincare, cosmetics, fragrances, haircare, and grooming essentials' },
  { name: 'Health & Medical', icon: 'HeartPulse', color: 'emerald', description: 'Pharmacy items, vitamins, supplements, wellness, and medical supplies' },
  { name: 'Food, Beverages & Grocery', icon: 'ShoppingBag', color: 'amber', description: 'Daily groceries, fresh produce, pantry staples, snacks, and drinks' },
  { name: 'Home, Kitchen & Furniture', icon: 'Home', color: 'cyan', description: 'Cookware, dining essentials, home decor, bedding, and furniture' },
  { name: 'Construction & Hardware', icon: 'Hammer', color: 'orange', description: 'Power tools, building materials, electrical fittings, and hardware supplies' },
  { name: 'Automotive & Parts', icon: 'Car', color: 'blue', description: 'Car accessories, spare parts, tires, oils, and maintenance gear' },
  { name: 'Packaging & Printing', icon: 'Package', color: 'indigo', description: 'Boxes, labels, bags, commercial printing, and shipping supplies' },
  { name: 'Sports, Toys & Hobbies', icon: 'Trophy', color: 'emerald', description: 'Fitness equipment, outdoor gear, kids toys, games, and hobby kits' },
  { name: 'Agriculture & Pets', icon: 'Sprout', color: 'emerald', description: 'Garden supplies, farming essentials, seeds, pet food, and pet care' },
  { name: 'Industrial & Machinery', icon: 'Factory', color: 'orange', description: 'Heavy equipment, factory tools, motors, safety gear, and industrial supplies' },
];

export const CategoriesManager: React.FC = () => {
  const {
    role,
    merchants,
    activeMerchant,
    categories,
    flyers,
    addCategory,
    updateCategory,
    deleteCategory,
    addToast
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [name, setName] = useState('');
  const [icon, setIcon] = useState('ShoppingBag');
  const [color, setColor] = useState('purple');
  const [description, setDescription] = useState('');
  const [targetMerchantId, setTargetMerchantId] = useState<string>('');

  const [selectedMerchantFilter, setSelectedMerchantFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'flyers' | 'newest'>('flyers');

  const effectiveMerchantId = activeMerchant?.id || merchants[0]?.id || 'mer_1';

  const myCategories = useMemo(() => {
    if (role === 'super_admin') {
      if (selectedMerchantFilter === 'all') return categories;
      if (selectedMerchantFilter === 'global') return categories.filter(c => c.merchantId === 'global');
      return categories.filter(c => c.merchantId === selectedMerchantFilter);
    }
    return categories.filter(c => c.merchantId === 'global' || c.merchantId === effectiveMerchantId);
  }, [role, categories, selectedMerchantFilter, effectiveMerchantId]);

  const myFlyers = useMemo(() => {
    if (role === 'super_admin') {
      if (selectedMerchantFilter === 'all') return flyers;
      return flyers.filter(f => f.merchantId === selectedMerchantFilter);
    }
    return flyers.filter(f => f.merchantId === effectiveMerchantId);
  }, [role, flyers, selectedMerchantFilter, effectiveMerchantId]);

  // Helper to map category flyers count
  const getFlyersCount = (catId: string) => {
    return myFlyers.filter(f => f.categoryId === catId).length;
  };

  // Filtered & Sorted categories
  const filteredCategories = useMemo(() => {
    return myCategories
      .filter(c => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return true;
        return c.name.toLowerCase().includes(query) || c.description.toLowerCase().includes(query);
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'flyers') return getFlyersCount(b.id) - getFlyersCount(a.id);
        return 0;
      });
  }, [myCategories, searchQuery, sortBy, myFlyers]);

  // Overall category metrics
  const totalFlyersAssigned = myFlyers.filter(f => f.categoryId && myCategories.some(c => c.id === f.categoryId)).length;
  const coveragePercent = myFlyers.length > 0 ? Math.round((totalFlyersAssigned / myFlyers.length) * 100) : 0;
  
  const topCategory = myCategories.reduce<(Category & { count: number }) | null>((acc, curr) => {
    const count = getFlyersCount(curr.id);
    if (!acc || count > acc.count) {
      return { ...curr, count };
    }
    return acc;
  }, null);

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setName('');
    setIcon('ShoppingBag');
    setColor('purple');
    setDescription('');
    setTargetMerchantId(
      role === 'super_admin'
        ? selectedMerchantFilter !== 'all'
          ? selectedMerchantFilter
          : 'global'
        : effectiveMerchantId
    );
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: Category) => {
    setEditingCategory(c);
    setName(c.name);
    setIcon(c.icon || 'Folder');
    setColor(c.color || 'purple');
    setDescription(c.description);
    setTargetMerchantId(c.merchantId || effectiveMerchantId);
    setIsModalOpen(true);
  };

  const handleDuplicate = (c: Category) => {
    addCategory({
      merchantId: c.merchantId || effectiveMerchantId,
      name: `${c.name} (Copy)`,
      icon: c.icon || 'Folder',
      color: c.color || 'purple',
      description: c.description
    });
    addToast('success', `Duplicated category "${c.name}"`);
  };

  const handleImportPresets = () => {
    let imported = 0;
    const mId = role === 'super_admin' ? (selectedMerchantFilter !== 'all' ? selectedMerchantFilter : 'global') : 'global';
    PRESET_TEMPLATES.forEach(p => {
      const exists = categories.some(c => c.name.toLowerCase() === p.name.toLowerCase());
      if (!exists) {
        addCategory({
          merchantId: mId,
          name: p.name,
          icon: p.icon,
          color: p.color,
          description: p.description
        });
        imported++;
      }
    });
    if (imported > 0) {
      addToast('success', `Imported ${imported} preset categories into catalog!`);
    } else {
      addToast('info', 'Preset categories already exist in catalog.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const mId = targetMerchantId || effectiveMerchantId;

    if (editingCategory) {
      updateCategory(editingCategory.id, {
        name: name.trim(),
        icon,
        color,
        description: description.trim(),
        merchantId: mId
      });
      addToast('success', 'Category updated successfully');
    } else {
      addCategory({
        merchantId: mId,
        name: name.trim(),
        icon,
        color,
        description: description.trim()
      });
    }

    setIsModalOpen(false);
  };

  const renderIcon = (iconName: string, className = 'w-5 h-5') => {
    const item = AVAILABLE_ICONS.find(i => i.id === iconName);
    if (item) {
      const IconComp = item.icon;
      return <IconComp className={className} />;
    }
    return <Folder className={className} />;
  };

  const getColorTheme = (themeId?: string) => {
    return COLOR_THEMES.find(t => t.id === themeId) || COLOR_THEMES[0];
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-gradient-to-br from-[#4285F4] to-indigo-600 text-white rounded-2xl shadow-md">
              <Tags className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  Catalog Categories
                </h1>
                <span className="px-2.5 py-0.5 bg-blue-100 text-[#4285F4] font-extrabold text-xs rounded-full">
                  {myCategories.length} Active
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Organize promotional flyers into searchable shopping collections for mobile users
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleImportPresets}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 border border-slate-200"
            title="Import popular retail category templates"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Import Presets</span>
          </button>

          <button
            id="btn-add-category-trigger"
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-gradient-to-r from-[#4285F4] to-indigo-600 hover:from-[#3367D6] hover:to-indigo-700 text-white text-xs font-black rounded-xl transition-all shadow-md hover:shadow-lg flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Category</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Cards - High Visibility UI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* TOTAL CATEGORIES */}
        <div className="p-4 bg-white rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all relative overflow-hidden flex items-center justify-between group">
          <div className="w-1.5 h-full bg-blue-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
          <div className="space-y-1 pl-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
              Total Categories
            </span>
            <div className="text-2xl lg:text-3xl font-black text-slate-900 leading-none">{myCategories.length}</div>
            <p className="text-[10px] text-slate-500 font-bold pt-0.5">Catalog taxonomies</p>
          </div>
          <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform shrink-0">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        {/* CATEGORIZED FLYERS */}
        <div className="p-4 bg-white rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all relative overflow-hidden flex items-center justify-between group">
          <div className="w-1.5 h-full bg-indigo-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
          <div className="space-y-1 pl-1">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
              Categorized Flyers
            </span>
            <div className="text-2xl lg:text-3xl font-black text-slate-900 leading-none">{totalFlyersAssigned}</div>
            <p className="text-[10px] text-slate-500 font-bold pt-0.5">Out of {myFlyers.length} total flyers</p>
          </div>
          <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-2xl shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform shrink-0">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        {/* TOP CATEGORY */}
        <div className="p-4 bg-white rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all relative overflow-hidden flex items-center justify-between group">
          <div className="w-1.5 h-full bg-amber-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
          <div className="space-y-1 pl-1 min-w-0 pr-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
              Top Category
            </span>
            <div className="text-base lg:text-lg font-black text-slate-900 truncate">
              {topCategory ? topCategory.name : 'N/A'}
            </div>
            <span className="inline-block text-[10px] font-extrabold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full shadow-2xs">
              {topCategory ? `${topCategory.count} Active Flyers` : 'No flyers yet'}
            </span>
          </div>
          <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-2xl shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* CATALOG COVERAGE */}
        <div className="p-4 bg-white rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all relative overflow-hidden flex items-center justify-between group">
          <div className="w-1.5 h-full bg-emerald-600 absolute left-0 top-0 bottom-0 rounded-l-3xl"></div>
          <div className="space-y-1.5 pl-1 w-full mr-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
              In-Card Coverage
            </span>
            <div className="flex items-center gap-2">
              <span className="text-2xl lg:text-3xl font-black text-emerald-600 leading-none tracking-tight">{coveragePercent}%</span>
              <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shadow-2xs">
                {coveragePercent >= 80 ? 'Optimal' : coveragePercent >= 50 ? 'Good' : 'Needs Review'}
              </span>
            </div>
            {/* Progress bar for Coverage */}
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden border border-slate-200/60">
              <div 
                className="bg-gradient-to-r from-emerald-500 to-teal-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${coveragePercent}%` }}
              ></div>
            </div>
          </div>
          <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-2xl shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="p-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search category name or description..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-[#4285F4] focus:border-[#4285F4]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            )}
          </div>

          {role === 'super_admin' && (
            <div className="flex items-center gap-1.5 w-full sm:w-auto">
              <span className="text-slate-500 font-bold text-[11px] whitespace-nowrap">Merchant:</span>
              <select
                value={selectedMerchantFilter}
                onChange={e => setSelectedMerchantFilter(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 border border-slate-200 rounded-xl font-bold text-slate-800 bg-white focus:ring-2 focus:ring-[#4285F4]"
              >
                <option value="all">All Categories ({categories.length})</option>
                <option value="global">Global Default Categories</option>
                {merchants.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.businessName}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-1.5 text-slate-500 font-bold">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <span>Sort By:</span>
          </div>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as any)}
            className="px-3 py-1.5 border border-slate-200 rounded-xl font-bold text-slate-800 bg-white focus:ring-2 focus:ring-[#4285F4]"
          >
            <option value="flyers">Most Flyers First</option>
            <option value="name">Category Name (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Categories Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredCategories.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white rounded-2xl border border-dashed border-slate-200">
            <Tags className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No categories found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              {searchQuery ? `No category matching "${searchQuery}"` : 'Get started by creating your first category or import pre-made templates.'}
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={handleImportPresets}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
              >
                Import Presets
              </button>
              <button
                onClick={handleOpenAdd}
                className="px-4 py-2 bg-[#4285F4] hover:bg-[#3367D6] text-white font-bold text-xs rounded-xl"
              >
                Create Category
              </button>
            </div>
          </div>
        ) : (
          filteredCategories.map(c => {
            const theme = getColorTheme(c.color);
            const flyerCount = getFlyersCount(c.id);

            return (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  {/* Top Color Accent Header Bar */}
                  <div className={`p-4 ${theme.bgLight} border-b ${theme.border} flex items-center justify-between`}>
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 bg-white text-slate-900 rounded-xl shadow-xs border ${theme.border}`}>
                        {renderIcon(c.icon, `w-5 h-5 ${theme.text}`)}
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-900 group-hover:text-[#4285F4] transition-colors">
                          {c.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                          {c.merchantId === 'global' ? (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-white/80 text-[#2563EB] rounded text-[10px] font-semibold border border-blue-100">
                              <Globe className="w-2.5 h-2.5" />
                              Global
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 bg-white/80 text-slate-600 rounded text-[10px] font-semibold border border-slate-200">
                              {role === 'super_admin'
                                ? merchants.find(m => m.id === c.merchantId)?.businessName || 'Custom'
                                : 'Custom'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <span className={`px-2.5 py-1 ${theme.bg} text-white font-extrabold text-[11px] rounded-full shadow-2xs`}>
                      {flyerCount} {flyerCount === 1 ? 'Flyer' : 'Flyers'}
                    </span>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-2">
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed font-normal min-h-[36px]">
                      {c.description || 'No detailed category summary added yet.'}
                    </p>

                    <div className="pt-2 flex items-center justify-between text-[11px] font-bold text-slate-500">
                      <span className="flex items-center gap-1 text-slate-400">
                        <FileText className="w-3.5 h-3.5" />
                        Linked Flyers:
                      </span>
                      <span className="text-slate-800 font-extrabold bg-slate-100 px-2 py-0.5 rounded-md">
                        {flyerCount}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Action Bar */}
                <div className="px-4 py-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handleDuplicate(c)}
                    className="text-[11px] font-bold text-slate-500 hover:text-[#4285F4] flex items-center gap-1 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Duplicate</span>
                  </button>

                  <div className="flex items-center gap-1">
                    {(role === 'super_admin' || c.merchantId !== 'global') && (
                      <>
                        <button
                          id={`btn-edit-cat-${c.id}`}
                          onClick={() => handleOpenEdit(c)}
                          className="p-1.5 text-slate-600 hover:text-[#4285F4] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit Category"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          id={`btn-delete-cat-${c.id}`}
                          onClick={() => {
                            if (window.confirm(`Delete category "${c.name}"? Existing flyers will become uncategorized.`)) {
                              deleteCategory(c.id);
                              addToast('info', `Category "${c.name}" deleted.`);
                            }
                          }}
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete Category"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal for Creating / Editing Category */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingCategory ? 'Edit Catalog Category' : 'Create New Category'}
          subtitle="Categories help mobile app users search, filter, and discover your deals"
          maxWidth="lg"
        >
          <form onSubmit={handleSubmit} className="space-y-5 text-xs">
            {/* Category Live Preview Box */}
            <div className="p-3.5 bg-slate-900 rounded-2xl border border-slate-800 text-white shadow-md">
              <div className="text-[10px] font-bold text-[#4285F4] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Live Card Badge Preview
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-800/80 rounded-xl border border-white/10">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 bg-white text-slate-900 rounded-xl shadow-xs`}>
                    {renderIcon(icon, `w-5 h-5 ${getColorTheme(color).text}`)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">
                      {name || 'Category Name Placeholder'}
                    </h4>
                    <p className="text-[11px] text-slate-400 line-clamp-1">
                      {description || 'Category description will appear here...'}
                    </p>
                  </div>
                </div>

                <span className={`px-2.5 py-1 ${getColorTheme(color).bg} text-white font-extrabold text-[10px] rounded-full`}>
                  3 Flyers
                </span>
              </div>
            </div>

            {/* Target Merchant for Super Admin */}
            {role === 'super_admin' && (
              <div>
                <label className="block font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>Merchant Catalog Owner <span className="text-rose-500">*</span></span>
                  <span className="text-[10px] text-slate-400 font-normal">Super Admin Control</span>
                </label>
                <select
                  id="select-cat-merchant"
                  value={targetMerchantId}
                  onChange={e => setTargetMerchantId(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 text-xs focus:ring-2 focus:ring-[#4285F4] focus:border-[#4285F4]"
                >
                  <option value="global">Global (Visible to All Merchants & Admin)</option>
                  {merchants.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.businessName} ({m.email})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Category Name */}
            <div>
              <label className="block font-bold text-slate-800 mb-1 flex items-center justify-between">
                <span>Category Name <span className="text-rose-500">*</span></span>
                <span className="text-[10px] text-slate-400 font-normal">Required</span>
              </label>
              <input
                id="input-cat-name"
                type="text"
                required
                placeholder="e.g. Fresh Fruits & Organic Vegetables"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 text-xs focus:ring-2 focus:ring-[#4285F4] focus:border-[#4285F4]"
              />
            </div>

            {/* Icon Picker Grid */}
            <div>
              <label className="block font-bold text-slate-800 mb-1.5 flex items-center justify-between">
                <span>Select Category Icon</span>
                <span className="text-[10px] text-[#4285F4] font-extrabold">Selected: {icon}</span>
              </label>

              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                {AVAILABLE_ICONS.map(item => {
                  const IconComp = item.icon;
                  const isSelected = icon === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setIcon(item.id)}
                      className={`px-2 py-2.5 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#4285F4] text-white font-bold shadow-xs scale-105'
                          : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/80'
                      }`}
                      title={item.label}
                    >
                      <IconComp className="w-4 h-4 shrink-0" />
                      <span className="text-[11px] leading-tight text-center">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color Accent Picker */}
            <div>
              <label className="block font-bold text-slate-800 mb-1.5">
                Accent Theme Color
              </label>

              <div className="flex flex-wrap items-center gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-200">
                {COLOR_THEMES.map(t => {
                  const isSelected = color === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setColor(t.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                        isSelected
                          ? `${t.bg} text-white shadow-xs scale-105`
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className={`w-3 h-3 rounded-full ${t.bg} border border-white/50`} />
                      <span>{t.name}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Description & Summary
              </label>
              <textarea
                id="textarea-cat-desc"
                rows={3}
                placeholder="Describe what deals or items fall under this category..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-slate-800 leading-relaxed focus:ring-2 focus:ring-[#4285F4] focus:border-[#4285F4]"
              />
            </div>

            {/* Modal Actions */}
            <div className="sticky -bottom-4 sm:-bottom-6 -mx-4 sm:-mx-6 px-4 sm:px-6 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] bg-white/95 backdrop-blur-xs border-t border-slate-200 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2 z-10">
              <button
                type="button"
                id="btn-cancel-cat-modal"
                onClick={() => setIsModalOpen(false)}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-save-cat-modal"
                className="w-full sm:w-auto justify-center px-6 py-2.5 bg-gradient-to-r from-[#4285F4] to-indigo-600 hover:from-[#3367D6] hover:to-indigo-700 text-white rounded-xl font-black shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{editingCategory ? 'Save Changes' : 'Create Category'}</span>
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
