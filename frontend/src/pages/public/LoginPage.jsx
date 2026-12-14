import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { useAuth } from '../../context/useAuth';
import { extractApiError } from '../../utils/format';

const DEMO_ACCOUNTS = [
  { label: 'Ứng viên', email: 'candidate1@htqltd.vn', pass: 'Candidate@123' },
  { label: 'Nhà tuyển dụng', email: 'employer1@htqltd.vn', pass: 'Employer@123' },
  { label: 'Admin', email: 'admin@htqltd.vn', pass: 'Admin@123' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!email.trim()) next.email = 'Vui lòng nhập email';
    if (!password) next.password = 'Vui lòng nhập mật khẩu';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      toast.success('Đăng nhập thành công');
      if (redirect && redirect.startsWith('/')) {
        navigate(redirect, { replace: true });
      } else if (user?.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else if (user?.role === 'EMPLOYER') {
        navigate('/employer', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      const parsed = extractApiError(err);
      setErrors(parsed.fieldErrors);
      toast.error(parsed.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-[16px] border border-[var(--color-border)] bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-bold text-[#141715]">Đăng nhập tài khoản</h1>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <Input
            label="Email"
            type="email"
            name="email"
            required
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            error={errors.email}
            placeholder="name@example.com"
          />

          <div className="relative">
            <Input
              label="Mật khẩu"
              type={showPassword ? 'text' : 'password'}
              name="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              error={errors.password}
              placeholder="Nhập mật khẩu"
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-pressed={showPassword}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              className="absolute top-[33px] right-2.5 flex h-8 w-8 items-center justify-center rounded-[6px] text-[#59615D] hover:text-[#141715] cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <Button type="submit" variant="accent" loading={submitting} className="w-full" size="lg">
            Đăng nhập
          </Button>
        </form>

        <div className="mt-6 border-t border-[var(--color-border)] pt-4">
          <p className="mb-2 text-xs font-medium text-[#59615D]">Điền nhanh tài khoản mẫu:</p>
          <div className="flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.pass);
                  setErrors({});
                }}
                className="rounded-[8px] border border-[#C5C8C4] bg-[#F7F7F4] px-2.5 py-1 text-xs font-medium text-[#141715] hover:border-[#0E6648] hover:bg-[#E9F4EF] cursor-pointer"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-[#434A46]">
          Chưa có tài khoản?{' '}
          <Link to="/register" className="font-semibold text-[#0E6648] hover:underline">
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
