import { AlertTriangle, Building2, Camera } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { catalogApi, companyApi, fileApi } from '../../api';
import { resolveAssetUrl } from '../../api/client';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Select from '../../components/Select';
import { DetailSkeleton } from '../../components/Skeleton';
import StatusBadge from '../../components/StatusBadge';
import Textarea from '../../components/Textarea';
import { COMPANY_SIZE_OPTIONS } from '../../constants/enums';
import { extractApiError } from '../../utils/format';

export default function EmployerCompanyPage() {
  const [provinces, setProvinces] = useState([]);
  const [exists, setExists] = useState(false);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    name: '',
    description: '',
    address: '',
    provinceId: '',
    phoneNumber: '',
    email: '',
    website: '',
    size: '',
    logoUrl: '',
    backgroundImage: '',
  });

  useEffect(() => {
    Promise.all([
      catalogApi.getProvinces(),
      companyApi.getMyCompany().catch((err) => {
        if (err?.response?.status === 404) return null;
        throw err;
      }),
    ])
      .then(([provList, comp]) => {
        setProvinces(provList || []);
        if (comp) {
          setExists(true);
          setStatus(comp.status);
          setForm({
            name: comp.name || '',
            description: comp.description || '',
            address: comp.address || '',
            provinceId: comp.provinceId || '',
            phoneNumber: comp.phoneNumber || '',
            email: comp.email || '',
            website: comp.website || '',
            size: comp.size || '',
            logoUrl: comp.logoUrl || '',
            backgroundImage: comp.backgroundImage || '',
          });
        }
      })
      .catch((err) => toast.error(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, []);

  const updateField = (field, val) => {
    setForm((p) => ({ ...p, [field]: val }));
    setErrors((p) => ({ ...p, [field]: undefined }));
  };

  const handleUpload = async (field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    try {
      const res = await fileApi.upload(file);
      updateField(field, res.url);
      toast.success('Tải ảnh thành công');
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setUploadingField('');
    }
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Tên công ty không được để trống';
    if (!form.address.trim()) next.address = 'Địa chỉ không được để trống';
    if (!form.provinceId) next.provinceId = 'Vui lòng chọn tỉnh/thành phố';
    if (!form.email.trim()) next.email = 'Email công ty không được để trống';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        address: form.address.trim(),
        email: form.email.trim(),
      };
      const saved = exists
        ? await companyApi.updateMyCompany(payload)
        : await companyApi.createMyCompany(payload);
      setExists(true);
      setStatus(saved.status);
      toast.success(
        exists ? 'Cập nhật thông tin công ty thành công' : 'Tạo hồ sơ công ty thành công',
      );
    } catch (err) {
      const parsed = extractApiError(err);
      setErrors(parsed.fieldErrors);
      toast.error(parsed.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <DetailSkeleton />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#141715]">Thông tin công ty</h1>
        {status && <StatusBadge type="company" status={status} />}
      </div>

      {status === 'PENDING' && (
        <div className="flex items-center gap-2 rounded-[12px] border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            Hồ sơ công ty đang chờ Admin duyệt. Khi được duyệt, bạn mới có thể đăng tin tuyển dụng.
          </span>
        </div>
      )}

      {status === 'SUSPENDED' && (
        <div className="flex items-center gap-2 rounded-[12px] border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
          <AlertTriangle className="h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
          <span>
            Công ty hiện đang bị đình chỉ hoạt động. Tất cả tin tuyển dụng tạm thời bị ẩn.
          </span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-[14px] border border-[var(--color-border)] bg-white p-6"
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-medium text-[#141715]">Logo công ty</p>
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[var(--color-border)] bg-[#F7F7F4]">
                {form.logoUrl ? (
                  <img
                    src={resolveAssetUrl(form.logoUrl)}
                    alt="Logo công ty"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Building2 className="h-8 w-8 text-[#59615D]" aria-hidden="true" />
                )}
              </div>
              <div>
                <label
                  htmlFor="logo-upload"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#C5C8C4] px-3 py-1.5 text-sm font-medium text-[#141715] hover:bg-[#F0F0EC]"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  {uploadingField === 'logoUrl' ? 'Đang tải...' : 'Tải logo'}
                </label>
                <input
                  id="logo-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleUpload('logoUrl', e)}
                  className="visually-hidden"
                />
                <p className="mt-1.5 text-xs text-[#59615D]">JPG, PNG, WebP ≤ 2MB</p>
              </div>
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-[#141715]">Ảnh bìa</p>
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-36 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[var(--color-border)] bg-[#F7F7F4]">
                {form.backgroundImage ? (
                  <img
                    src={resolveAssetUrl(form.backgroundImage)}
                    alt="Ảnh bìa công ty"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-xs text-[#59615D]">Chưa có ảnh</span>
                )}
              </div>
              <div>
                <label
                  htmlFor="bg-upload"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#C5C8C4] px-3 py-1.5 text-sm font-medium text-[#141715] hover:bg-[#F0F0EC]"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  {uploadingField === 'backgroundImage' ? 'Đang tải...' : 'Tải ảnh bìa'}
                </label>
                <input
                  id="bg-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleUpload('backgroundImage', e)}
                  className="visually-hidden"
                />
                <p className="mt-1.5 text-xs text-[#59615D]">JPG, PNG, WebP ≤ 2MB</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Tên công ty"
            required
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            error={errors.name}
          />
          <Input
            label="Email liên hệ"
            type="email"
            required
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            error={errors.email}
          />
          <Input
            label="Số điện thoại"
            type="tel"
            value={form.phoneNumber}
            onChange={(e) => updateField('phoneNumber', e.target.value)}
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
          <Input
            label="Website"
            placeholder="https://company.vn"
            value={form.website}
            onChange={(e) => updateField('website', e.target.value)}
          />
          <Select
            label="Quy mô công ty"
            value={form.size}
            onChange={(e) => updateField('size', e.target.value)}
            placeholder="Chọn quy mô"
            options={COMPANY_SIZE_OPTIONS.map((s) => ({ value: s, label: s }))}
          />
        </div>

        <Input
          label="Địa chỉ cụ thể"
          required
          value={form.address}
          onChange={(e) => updateField('address', e.target.value)}
          error={errors.address}
        />

        <Textarea
          label="Mô tả doanh nghiệp"
          rows={5}
          value={form.description}
          onChange={(e) => updateField('description', e.target.value)}
        />

        <div className="flex justify-end">
          <Button type="submit" loading={saving}>
            {exists ? 'Lưu cập nhật' : 'Tạo hồ sơ công ty'}
          </Button>
        </div>
      </form>
    </div>
  );
}
