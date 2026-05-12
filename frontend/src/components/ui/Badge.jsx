const variants = {
  success: 'badge-success',
  warning: 'badge-warning',
  danger: 'badge-danger',
  primary: 'badge-primary',
  gray: 'badge bg-gray-100 text-gray-700',
};

export default function Badge({ children, variant = 'gray' }) {
  return <span className={variants[variant] || variants.gray}>{children}</span>;
}

export function StatusBadge({ status }) {
  const map = {
    active: { variant: 'success', label: 'Active' },
    completed: { variant: 'primary', label: 'Completed' },
    draft: { variant: 'gray', label: 'Draft' },
    paused: { variant: 'warning', label: 'Paused' },
    pending: { variant: 'warning', label: 'Pending' },
    approved: { variant: 'success', label: 'Approved' },
    rejected: { variant: 'danger', label: 'Rejected' },
    in_progress: { variant: 'primary', label: 'In Progress' },
    accepted: { variant: 'primary', label: 'Accepted' },
    inactive: { variant: 'gray', label: 'Inactive' },
    suspended: { variant: 'danger', label: 'Suspended' },
  };
  const { variant, label } = map[status] || { variant: 'gray', label: status };
  return <Badge variant={variant}>{label}</Badge>;
}
