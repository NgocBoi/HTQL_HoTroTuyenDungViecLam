import { useState } from 'react';
import toast from 'react-hot-toast';
import { userApi } from '../../api';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { extractApiError } from '../../utils/format';

const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

export default function ChangePasswordPage() {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.currentPassword) next.currentPassword = 'Vui lòng nhập mật khẩu hiện tại';
    if (!PASSWORD_REGEX.test(form.newPassword)) {
      next.newPassword = 'Mật khẩu mới phải có ít nhất 8 ký tự, gồm cả chữ và số';
    }
    if (form.confirmPassword !== form.newPassword) {
      next.confirmPassword = 'Xác nhận mật khẩu mới không khớp';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      await userApi.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      toast.success('Đổi mật khẩu thành công');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      const parsed = extractApiError(err);
      setErrors(parsed.fieldErrors);
      toast.error(parsed.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#141715]">Đổi mật khẩu</h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="max-w-xl space-y-4 rounded-[14px] border border-[var(--color-border)] bg-white p-6"
      >
        <Input
          label="Mật khẩu hiện tại"
          type="password"
          required
          autoComplete="current-password"
          value={form.currentPassword}
          onChange={(e) => {
            setForm((p) => ({ ...p, currentPassword: e.target.value }));
            setErrors((p) => ({ ...p, currentPassword: undefined }));
          }}
          error={errors.currentPassword}
        />

        <Input
          label="Mật khẩu mới"
          type="password"
          required
          autoComplete="new-password"
          hint="Tối thiểu 8 ký tự, gồm cả chữ và số"
          value={form.newPassword}
          onChange={(e) => {
            setForm((p) => ({ ...p, newPassword: e.target.value }));
            setErrors((p) => ({ ...p, newPassword: undefined }));
          }}
          error={errors.newPassword}
        />

        <Input
          label="Xác nhận mật khẩu mới"
          type="password"
          required
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={(e) => {
            setForm((p) => ({ ...p, confirmPassword: e.target.value }));
            setErrors((p) => ({ ...p, confirmPassword: undefined }));
          }}
          error={errors.confirmPassword}
        />

        <Button type="submit" loading={saving}>
          Cập nhật mật khẩu
        </Button>
      </form>
    </div>
  );
}
