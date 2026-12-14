export const ROLE_LABELS = {
  CANDIDATE: 'Ứng viên',
  EMPLOYER: 'Nhà tuyển dụng',
  ADMIN: 'Quản trị viên',
};

export const USER_STATUS_META = {
  ACTIVE: {
    label: 'Hoạt động',
    dotClass: 'bg-emerald-600',
    className: 'bg-[#E9F4EF] text-[#0A4F37] border-[#C6E3D6]',
  },
  LOCKED: {
    label: 'Đã khóa',
    dotClass: 'bg-rose-600',
    className: 'bg-rose-50 text-rose-800 border-rose-200',
  },
};

export const COMPANY_STATUS_META = {
  PENDING: {
    label: 'Chờ duyệt',
    dotClass: 'bg-amber-600',
    className: 'bg-amber-50 text-amber-900 border-amber-200',
  },
  ACTIVE: {
    label: 'Hoạt động',
    dotClass: 'bg-emerald-600',
    className: 'bg-[#E9F4EF] text-[#0A4F37] border-[#C6E3D6]',
  },
  SUSPENDED: {
    label: 'Đình chỉ',
    dotClass: 'bg-rose-600',
    className: 'bg-rose-50 text-rose-800 border-rose-200',
  },
};

export const JOB_STATUS_META = {
  DRAFT: {
    label: 'Nháp',
    dotClass: 'bg-slate-500',
    className: 'bg-[#F0F0EC] text-[#3E4440] border-[#D4D7D3]',
  },
  OPEN: {
    label: 'Đang tuyển',
    dotClass: 'bg-emerald-600',
    className: 'bg-[#E9F4EF] text-[#0A4F37] border-[#C6E3D6]',
  },
  HIDDEN: {
    label: 'Tạm ẩn',
    dotClass: 'bg-amber-600',
    className: 'bg-amber-50 text-amber-900 border-amber-200',
  },
  CLOSED: {
    label: 'Đã đóng',
    dotClass: 'bg-slate-600',
    className: 'bg-slate-100 text-slate-800 border-slate-300',
  },
  EXPIRED: {
    label: 'Hết hạn',
    dotClass: 'bg-rose-600',
    className: 'bg-rose-50 text-rose-800 border-rose-200',
  },
};

export const EMPLOYER_JOB_TRANSITIONS = {
  DRAFT: ['OPEN', 'CLOSED'],
  OPEN: ['HIDDEN', 'CLOSED'],
  HIDDEN: ['OPEN', 'CLOSED'],
  EXPIRED: ['CLOSED'],
  CLOSED: [],
};

export const EMPLOYMENT_TYPE_LABELS = {
  FULL_TIME: 'Toàn thời gian',
  PART_TIME: 'Bán thời gian',
  INTERNSHIP: 'Thực tập',
  REMOTE: 'Từ xa',
  FREELANCE: 'Tự do',
};

export const EXPERIENCE_LABELS = {
  NONE: 'Không yêu cầu',
  LT_1Y: 'Dưới 1 năm',
  Y1_3: '1–3 năm',
  Y3_5: '3–5 năm',
  GT_5Y: 'Trên 5 năm',
};

export const APPLICATION_STATUS_META = {
  PENDING: {
    label: 'Chờ xử lý',
    dotClass: 'bg-slate-500',
    className: 'bg-[#F0F0EC] text-[#3E4440] border-[#D4D7D3]',
  },
  REVIEWING: {
    label: 'Đang xem xét',
    dotClass: 'bg-sky-600',
    className: 'bg-sky-50 text-sky-900 border-sky-200',
  },
  SHORTLISTED: {
    label: 'Tiềm năng',
    dotClass: 'bg-indigo-600',
    className: 'bg-indigo-50 text-indigo-900 border-indigo-200',
  },
  INTERVIEW: {
    label: 'Mời phỏng vấn',
    dotClass: 'bg-amber-600',
    className: 'bg-amber-50 text-amber-900 border-amber-200',
  },
  ACCEPTED: {
    label: 'Được tuyển',
    dotClass: 'bg-emerald-600',
    className: 'bg-[#E9F4EF] text-[#0A4F37] border-[#C6E3D6]',
  },
  REJECTED: {
    label: 'Không được tuyển',
    dotClass: 'bg-rose-600',
    className: 'bg-rose-50 text-rose-800 border-rose-200',
  },
  WITHDRAWN: {
    label: 'Đã rút',
    dotClass: 'bg-slate-500',
    className: 'bg-[#F0F0EC] text-[#59615D] border-[#D4D7D3]',
  },
};

export const NOTIFICATION_TYPE_LABELS = {
  APPLICATION_STATUS: 'Trạng thái hồ sơ',
  NEW_APPLICATION: 'Hồ sơ mới',
  NEW_JOB: 'Việc làm mới',
  SYSTEM: 'Hệ thống',
};

export const SALARY_PRESETS = [
  { value: '', label: 'Tất cả mức lương', min: undefined, max: undefined },
  { value: '0-10', label: 'Dưới 10 triệu', min: 0, max: 10000000 },
  { value: '10-15', label: '10 – 15 triệu', min: 10000000, max: 15000000 },
  { value: '15-25', label: '15 – 25 triệu', min: 15000000, max: 25000000 },
  { value: '25-40', label: '25 – 40 triệu', min: 25000000, max: 40000000 },
  { value: '40+', label: 'Trên 40 triệu', min: 40000000, max: undefined },
];

export const COMPANY_SIZE_OPTIONS = [
  'Dưới 25 nhân viên',
  '25-99 nhân viên',
  '100-499 nhân viên',
  '500-999 nhân viên',
  'Trên 1000 nhân viên',
];
