import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { useAuth } from '../../context/useAuth';
import { extractApiError } from '../../utils/format';

const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'CANDIDATE',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Họ tên không được để trống';
    if (!form.email.trim()) {
      next.email = 'Email không được để trống';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Email không đúng định dạng';
    }
    if (!PASSWORD_REGEX.test(form.password)) {
      next.password = 'Mật khẩu phải có ít nhất 8 ký tự, gồm cả chữ và số';
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Xác nhận mật khẩu không khớp';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const user = await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      toast.success('Đăng ký tài khoản thành công');
      navigate(user?.role === 'EMPLOYER' ? '/employer/company' : '/', { replace: true });
    } catch (err) {
      const parsed = extractApiError(err);
      setErrors(parsed.fieldErrors);
      toast.error(parsed.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-10">
      <div className="rounded-[16px] border border-[var(--color-border)] bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-bold text-[#141715]">Tạo tài khoản mới</h1>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-[#141715]">Vai trò</legend>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'CANDIDATE', label: 'Ứng viên' },
                { value: 'EMPLOYER', label: 'Nhà tuyển dụng' },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`flex cursor-pointer items-center gap-2 rounded-[8px] border px-3 py-2.5 text-sm font-medium transition ${
                    form.role === opt.value
                      ? 'border-[#0E6648] bg-[#E9F4EF] text-[#0A4F37]'
                      : 'border-[#C5C8C4] bg-white text-[#434A46] hover:bg-[#F7F7F4]'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={opt.value}
                    checked={form.role === opt.value}
                    onChange={(e) => updateField('role', e.target.value)}
                    className="accent-[#0E6648]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <Input
            label="Họ và tên"
            name="fullName"
            required
            autoComplete="name"
            value={form.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            error={errors.fullName}
            placeholder="Nguyễn Văn A"
          />

          <Input
            label="Email"
            type="email"
            name="email"
            required
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            error={errors.email}
            placeholder="name@example.com"
          />

          <div className="relative">
            <Input
              label="Mật khẩu"
              type={showPassword ? 'text' : 'password'}
              name="password"
              required
              autoComplete="new-password"
              hint="Tối thiểu 8 ký tự, gồm cả chữ và số"
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              error={errors.password}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-pressed={showPassword}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              className="absolute top-[52px] right-2.5 flex h-8 w-8 items-center justify-center rounded-[6px] text-[#59615D] hover:text-[#141715] cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <Input
            label="Xác nhận mật khẩu"
            type={showPassword ? 'text' : 'password'}
            name="confirmPassword"
            required
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(e) => updateField('confirmPassword', e.target.value)}
            error={errors.confirmPassword}
          />

          <Button type="submit" variant="accent" loading={submitting} className="w-full" size="lg">
            Đăng ký tài khoản
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#434A46]">
          Đã có tài khoản?{' '}
          <Link to="/login" className="font-semibold text-[#0E6648] hover:underline">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}
