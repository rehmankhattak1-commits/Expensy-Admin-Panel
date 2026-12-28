import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const normalized = status.toLowerCase();
  const displayLabel =
    normalized === 'pending_approval' ? 'Pending Approval' : status.replace(/_/g, ' ');
  
  let colorStyle = 'bg-slate-100 text-slate-700 border-slate-200';

  if (['active', 'published', 'completed', 'paid', 'approved'].includes(normalized)) {
    colorStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200/80 font-medium';
  } else if (['due', 'warning', 'pending', 'pending_approval', 'draft'].includes(normalized)) {
    colorStyle = 'bg-amber-50 text-amber-700 border-amber-200/80 font-medium';
  } else if (['expired', 'overdue', 'deactivated', 'suspended', 'disabled', 'failed', 'inactive', 'rejected'].includes(normalized)) {
    colorStyle = 'bg-rose-50 text-rose-700 border-rose-200/80 font-medium';
  } else if (['starter', 'professional', 'enterprise'].includes(normalized)) {
    colorStyle = 'bg-blue-50 text-[#4285F4] border-blue-200/80 font-medium';
  }

  const sizeStyle = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs md:text-sm';

  return (
    <span
      id={`badge-${normalized}`}
      className={`inline-flex items-center rounded-full border ${colorStyle} ${sizeStyle} whitespace-nowrap capitalize`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-70" />
      {displayLabel}
    </span>
  );
};
