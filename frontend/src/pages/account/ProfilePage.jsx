import { Camera, User } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { fileApi, userApi } from '../../api';
import { resolveAssetUrl } from '../../api/client';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Textarea from '../../components/Textarea';
import { useAuth } from '../../context/useAuth';
import { extractApiError } from '../../utils/format';

function buildForm(user) {
  return {
    fullName: user?.fullName || '',
    phoneNumber: user?.phoneNumber || '',
    avatarUrl: user?.avatarUrl || '',
    dateOfBirth: user?.dateOfBirth || '',
    address: user?.address || '',
    summary: user?.summary || '',
  };
}

export default function ProfilePage() {
  const { user, updateUserLocal } = useAuth();
  const [prevUser, setPrevUser] = useState(user);
  const [form, setForm] = useState(() => buildForm(user));
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  if (user && user !== prevUser) {
    setPrevUser(user);
    setForm(buildForm(user));
  }

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await fileApi.upload(file);
      setForm((prev) => ({ ...prev, avatarUrl: res.url }));
      toast.success('Tải ảnh đại diện thành công');
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) {
      setErrors({ fullName: 'Họ tên không được để trống' });
      return;
    }
    setSaving(true);
    try {
      const updated = await userApi.updateMe({
        fullName: form.fullName.trim(),
        phoneNumber: form.phoneNumber.trim(),
        avatarUrl: form.avatarUrl || null,
        dateOfBirth: form.dateOfBirth || null,
        address: form.address.trim(),
        summary: form.summary.trim(),
      });
      updateUserLocal(updated);
      toast.success('Cập nhật thông tin cá nhân thành công');
    } catch (err) {
      const parsed = extractApiError(err);
      setErrors(parsed.fieldErrors);
      toast.error(parsed.message);
    } finally {
      setSaving(false);
    }
  };

  const avatarSrc = resolveAssetUrl(form.avatarUrl);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#141715]">Thông tin cá nhân</h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-[14px] border border-[var(--color-border)] bg-white p-6"
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-[var(--color-border)] bg-[#F7F7F4]">
            {avatarSrc ? (
              <img src={avatarSrc} alt="Ảnh đại diện" className="h-full w-full object-cover" />
            ) : (
              <User className="h-8 w-8 text-[#59615D]" aria-hidden="true" />
            )}
          </div>
          <div>
            <label
              htmlFor="avatar-upload"
              className="inline-flex cursor-pointer items-center gap-2 rounded-[8px] border border-[#C5C8C4] bg-white px-3.5 py-2 text-sm font-medium text-[#141715] hover:bg-[#F0F0EC]"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              {uploading ? 'Đang tải lên...' : 'Đổi ảnh đại diện'}
            </label>
            <input
              id="avatar-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarChange}
              disabled={uploading}
              className="visually-hidden"
            />
            <p className="mt-1.5 text-xs text-[#59615D]">JPG, PNG hoặc WebP. Tối đa 2MB.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Email"
            value={user?.email || ''}
            disabled
            className="bg-[#F0F0EC] text-[#59615D]"
          />
          <Input
            label="Họ và tên"
            required
            value={form.fullName}
            onChange={(e) => {
              setForm((p) => ({ ...p, fullName: e.target.value }));
              setErrors((p) => ({ ...p, fullName: undefined }));
            }}
            error={errors.fullName}
          />
          <Input
            label="Số điện thoại"
            type="tel"
            autoComplete="tel"
            value={form.phoneNumber}
            onChange={(e) => setForm((p) => ({ ...p, phoneNumber: e.target.value }))}
            error={errors.phoneNumber}
          />
          <Input
            label="Ngày sinh"
            type="date"
            value={form.dateOfBirth}
            onChange={(e) => setForm((p) => ({ ...p, dateOfBirth: e.target.value }))}
            error={errors.dateOfBirth}
          />
        </div>

        <Input
          label="Địa chỉ"
          autoComplete="street-address"
          value={form.address}
          onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
          error={errors.address}
        />

        <Textarea
          label="Giới thiệu bản thân"
          rows={4}
          value={form.summary}
          onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
          error={errors.summary}
        />

        <div className="flex justify-end">
          <Button type="submit" loading={saving}>
            Lưu thay đổi
          </Button>
        </div>
      </form>
    </div>
  );
}
