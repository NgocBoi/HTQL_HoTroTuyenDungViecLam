export function formatSalary(salaryMin, salaryMax, salaryNegotiable) {
  if (salaryNegotiable) {
    return 'Thỏa thuận';
  }
  const toMillion = (val) => {
    if (val == null) return null;
    const m = val / 1_000_000;
    return Number.isInteger(m) ? `${m}` : m.toFixed(1).replace(/\.0$/, '');
  };
  const minStr = toMillion(salaryMin);
  const maxStr = toMillion(salaryMax);
  if (minStr && maxStr) {
    if (minStr === maxStr) return `${minStr} triệu`;
    return `${minStr} – ${maxStr} triệu`;
  }
  if (minStr) return `Từ ${minStr} triệu`;
  if (maxStr) return `Đến ${maxStr} triệu`;
  return 'Thỏa thuận';
}

export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hh}:${mm}`;
}

export function extractApiError(err, fallback = 'Đã xảy ra lỗi, vui lòng thử lại') {
  const data = err?.response?.data;
  if (data && typeof data === 'object') {
    return {
      code: data.code || 'ERROR',
      message: data.message || fallback,
      fieldErrors: data.errors && typeof data.errors === 'object' ? data.errors : {},
    };
  }
  if (err?.message === 'Network Error') {
    return {
      code: 'NETWORK_ERROR',
      message: 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra backend.',
      fieldErrors: {},
    };
  }
  return { code: 'ERROR', message: fallback, fieldErrors: {} };
}

export function isJobExpired(expiryDate, status) {
  if (status === 'EXPIRED') return true;
  if (!expiryDate) return false;
  const today = new Date().toISOString().slice(0, 10);
  return expiryDate < today;
}
