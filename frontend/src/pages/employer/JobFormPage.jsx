import { AlertTriangle } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { catalogApi, companyApi, jobApi } from '../../api';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Select from '../../components/Select';
import { DetailSkeleton } from '../../components/Skeleton';
import Textarea from '../../components/Textarea';
import { EMPLOYMENT_TYPE_LABELS, EXPERIENCE_LABELS } from '../../constants/enums';
import { extractApiError } from '../../utils/format';

export default function JobFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [occupations, setOccupations] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    title: '',
    occupationId: '',
    provinceId: '',
    address: '',
    description: '',
    requirement: '',
    benefit: '',
    workingTime: '',
    salaryMin: '',
    salaryMax: '',
    salaryNegotiable: false,
    employmentType: 'FULL_TIME',
    experience: 'Y1_3',
    hiringQuota: 1,
    expiryDate: '',
    status: 'OPEN',
  });

  useEffect(() => {
    Promise.all([
      catalogApi.getOccupations(),
      catalogApi.getProvinces(),
      companyApi.getMyCompany().catch(() => null),
      isEdit ? jobApi.getById(id) : Promise.resolve(null),
    ])
      .then(([occ, prov, comp, job]) => {
        setOccupations(occ || []);
        setProvinces(prov || []);
        setCompany(comp);
        if (job) {
          setForm({
            title: job.title || '',
            occupationId: job.occupationId || '',
            provinceId: job.provinceId || '',
            address: job.address || '',
            description: job.description || '',
            requirement: job.requirement || '',
            benefit: job.benefit || '',
            workingTime: job.workingTime || '',
            salaryMin: job.salaryMin ?? '',
            salaryMax: job.salaryMax ?? '',
            salaryNegotiable: Boolean(job.salaryNegotiable),
            employmentType: job.employmentType || 'FULL_TIME',
            experience: job.experience || 'NONE',
            hiringQuota: job.hiringQuota ?? 1,
            expiryDate: job.expiryDate || '',
            status: job.status || 'OPEN',
          });
        }
      })
      .catch((err) => toast.error(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const updateField = (field, val) => {
    setForm((p) => ({ ...p, [field]: val }));
    setErrors((p) => ({ ...p, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Tiêu đề không được để trống';
    if (!form.occupationId) next.occupationId = 'Vui lòng chọn ngành nghề';
    if (!form.provinceId) next.provinceId = 'Vui lòng chọn tỉnh/thành phố';
    if (!form.description.trim()) next.description = 'Mô tả công việc không được để trống';
    if (!form.requirement.trim()) next.requirement = 'Yêu cầu tuyển dụng không được để trống';
    if (!form.benefit.trim()) next.benefit = 'Quyền lợi không được để trống';
    if (!form.expiryDate) {
      next.expiryDate = 'Vui lòng chọn hạn ứng tuyển';
    } else {
      const today = new Date().toISOString().slice(0, 10);
      if (form.expiryDate <= today) {
        next.expiryDate = 'Hạn ứng tuyển phải sau ngày hôm nay';
      }
    }
    if (!form.salaryNegotiable) {
      if (form.salaryMin === '' || Number(form.salaryMin) < 0) {
        next.salaryMin = 'Vui lòng nhập mức lương tối thiểu';
      }
      if (form.salaryMax === '' || Number(form.salaryMax) < 0) {
        next.salaryMax = 'Vui lòng nhập mức lương tối đa';
      }
      if (
        form.salaryMin !== '' &&
        form.salaryMax !== '' &&
        Number(form.salaryMin) > Number(form.salaryMax)
      ) {
        next.salaryMax = 'Lương tối đa phải lớn hơn hoặc bằng lương tối thiểu';
      }
    }
    if (!form.hiringQuota || Number(form.hiringQuota) < 1) {
      next.hiringQuota = 'Số lượng tuyển phải từ 1 trở lên';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submitWithStatus = async (desiredStatus) => {
    if (!validate()) return;
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      occupationId: form.occupationId,
      provinceId: form.provinceId,
      address: form.address.trim(),
      description: form.description.trim(),
      requirement: form.requirement.trim(),
      benefit: form.benefit.trim(),
      workingTime: form.workingTime.trim(),
      salaryNegotiable: form.salaryNegotiable,
      salaryMin: form.salaryNegotiable ? null : Number(form.salaryMin),
      salaryMax: form.salaryNegotiable ? null : Number(form.salaryMax),
      employmentType: form.employmentType,
      experience: form.experience,
      hiringQuota: Number(form.hiringQuota),
      expiryDate: form.expiryDate,
      ...(isEdit ? {} : { status: desiredStatus }),
    };

    try {
      if (isEdit) {
        await jobApi.update(id, payload);
        toast.success('Cập nhật tin tuyển dụng thành công');
      } else {
        await jobApi.create(payload);
        toast.success(
          desiredStatus === 'DRAFT' ? 'Đã lưu tin nháp' : 'Đăng tin tuyển dụng thành công',
        );
      }
      navigate('/employer/jobs');
    } catch (err) {
      const parsed = extractApiError(err);
      setErrors(parsed.fieldErrors);
      toast.error(parsed.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <DetailSkeleton />;

  const companyBlocked = !isEdit && (!company || company.status !== 'ACTIVE');

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#141715]">
          {isEdit ? 'Chỉnh sửa tin tuyển dụng' : 'Đăng tin tuyển dụng mới'}
        </h1>
        <Link to="/employer/jobs" className="text-sm font-medium text-[#434A46] hover:text-[#0E6648]">
          ← Danh sách tin
        </Link>
      </div>

      {companyBlocked ? (
        <div className="rounded-[14px] border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <p className="font-semibold">Chưa thể đăng tin tuyển dụng</p>
              <p className="mt-1">
                {!company
                  ? 'Bạn cần tạo hồ sơ công ty trước khi đăng tin.'
                  : 'Công ty của bạn hiện chưa ở trạng thái Hoạt động (cần Admin duyệt).'}
              </p>
              <Link
                to="/employer/company"
                className="mt-3 inline-block rounded-[8px] bg-amber-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800"
              >
                Đi tới Thông tin công ty
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitWithStatus('OPEN');
          }}
          noValidate
          className="space-y-5 rounded-[14px] border border-[var(--color-border)] bg-white p-6"
        >
          <Input
            label="Tiêu đề công việc"
            required
            placeholder="Ví dụ: Lập trình viên Java Spring Boot"
            value={form.title}
            onChange={(e) => updateField('title', e.target.value)}
            error={errors.title}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Ngành nghề"
              required
              value={form.occupationId}
              onChange={(e) => updateField('occupationId', e.target.value)}
              placeholder="Chọn ngành nghề"
              options={occupations.map((o) => ({ value: o.id, label: o.name }))}
              error={errors.occupationId}
            />
            <Select
              label="Tỉnh / Thành phố"
              required
              value={form.provinceId}
              onChange={(e) => updateField('provinceId', e.target.value)}
              placeholder="Chọn tỉnh/thành phố"
              options={provinces.map((p) => ({ value: p.id, label: p.name }))}
              error={errors.provinceId}
            />
            <Select
              label="Hình thức làm việc"
              required
              value={form.employmentType}
              onChange={(e) => updateField('employmentType', e.target.value)}
              options={Object.entries(EMPLOYMENT_TYPE_LABELS).map(([value, label]) => ({
                value,
                label,
              }))}
            />
            <Select
              label="Kinh nghiệm"
              required
              value={form.experience}
              onChange={(e) => updateField('experience', e.target.value)}
              options={Object.entries(EXPERIENCE_LABELS).map(([value, label]) => ({
                value,
                label,
              }))}
            />
            <Input
              label="Số lượng cần tuyển"
              type="number"
              min={1}
              required
              value={form.hiringQuota}
              onChange={(e) => updateField('hiringQuota', e.target.value)}
              error={errors.hiringQuota}
            />
            <Input
              label="Hạn ứng tuyển"
              type="date"
              required
              value={form.expiryDate}
              onChange={(e) => updateField('expiryDate', e.target.value)}
              error={errors.expiryDate}
            />
          </div>

          <div className="space-y-3 rounded-[10px] bg-[#F7F7F4] p-4">
            <div className="flex items-center gap-2">
              <input
                id="salary-negotiable"
                type="checkbox"
                checked={form.salaryNegotiable}
                onChange={(e) => updateField('salaryNegotiable', e.target.checked)}
                className="h-4 w-4 accent-[#0E6648]"
              />
              <label htmlFor="salary-negotiable" className="text-sm font-medium text-[#141715]">
                Mức lương thỏa thuận
              </label>
            </div>

            {!form.salaryNegotiable && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Lương tối thiểu (VNĐ)"
                  type="number"
                  min={0}
                  step={500000}
                  required
                  placeholder="10000000"
                  value={form.salaryMin}
                  onChange={(e) => updateField('salaryMin', e.target.value)}
                  error={errors.salaryMin}
                />
                <Input
                  label="Lương tối đa (VNĐ)"
                  type="number"
                  min={0}
                  step={500000}
                  required
                  placeholder="20000000"
                  value={form.salaryMax}
                  onChange={(e) => updateField('salaryMax', e.target.value)}
                  error={errors.salaryMax}
                />
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Địa chỉ làm việc"
              value={form.address}
              onChange={(e) => updateField('address', e.target.value)}
            />
            <Input
              label="Thời gian làm việc"
              placeholder="Thứ 2 - Thứ 6 (08:30 - 17:30)"
              value={form.workingTime}
              onChange={(e) => updateField('workingTime', e.target.value)}
            />
          </div>

          <Textarea
            label="Mô tả công việc"
            required
            rows={4}
            value={form.description}
            onChange={(e) => updateField('description', e.target.value)}
            error={errors.description}
          />

          <Textarea
            label="Yêu cầu tuyển dụng"
            required
            rows={4}
            value={form.requirement}
            onChange={(e) => updateField('requirement', e.target.value)}
            error={errors.requirement}
          />

          <Textarea
            label="Quyền lợi"
            required
            rows={4}
            value={form.benefit}
            onChange={(e) => updateField('benefit', e.target.value)}
            error={errors.benefit}
          />

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => navigate('/employer/jobs')} disabled={saving}>
              Hủy
            </Button>
            {!isEdit && (
              <Button
                variant="outlineEmerald"
                onClick={() => submitWithStatus('DRAFT')}
                loading={saving}
              >
                Lưu nháp
              </Button>
            )}
            <Button type="submit" variant="accent" loading={saving}>
              {isEdit ? 'Lưu thay đổi' : 'Đăng tin ngay'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
