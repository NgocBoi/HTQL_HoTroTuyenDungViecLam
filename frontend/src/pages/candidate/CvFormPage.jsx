import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { catalogApi, cvApi } from '../../api';
import Button from '../../components/Button';
import CvPreviewCard from '../../components/CvPreviewCard';
import Input from '../../components/Input';
import Select from '../../components/Select';
import { DetailSkeleton } from '../../components/Skeleton';
import Textarea from '../../components/Textarea';
import { useAuth } from '../../context/useAuth';
import { extractApiError } from '../../utils/format';

const EMPTY_EDU = { school: '', major: '', from: '', to: '', description: '' };
const EMPTY_EXP = { company: '', position: '', from: '', to: '', description: '' };

export default function CvFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [occupations, setOccupations] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [skillInput, setSkillInput] = useState('');
  const [certInput, setCertInput] = useState('');

  const [form, setForm] = useState({
    name: '',
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phoneNumber || '',
    address: user?.address || '',
    desiredPosition: '',
    occupationId: '',
    careerObjective: '',
    educations: [{ ...EMPTY_EDU }],
    experiences: [{ ...EMPTY_EXP }],
    skills: [],
    certificates: [],
  });

  useEffect(() => {
    catalogApi.getOccupations().then((res) => setOccupations(res || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return undefined;
    let cancelled = false;
    cvApi
      .getById(id)
      .then((cv) => {
        if (cancelled) return;
        setForm({
          name: cv.name || '',
          fullName: cv.fullName || '',
          email: cv.email || '',
          phone: cv.phone || '',
          address: cv.address || '',
          desiredPosition: cv.desiredPosition || '',
          occupationId: cv.occupationId || '',
          careerObjective: cv.careerObjective || '',
          educations: cv.educations?.length ? cv.educations : [],
          experiences: cv.experiences?.length ? cv.experiences : [],
          skills: cv.skills || [],
          certificates: cv.certificates || [],
        });
      })
      .catch((err) => {
        if (!cancelled) {
          toast.error(extractApiError(err).message);
          navigate('/candidate/cvs');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, isEdit, navigate]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const updateArrayItem = (key, idx, field, val) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].map((item, i) => (i === idx ? { ...item, [field]: val } : item)),
    }));
  };

  const addSkill = () => {
    const val = skillInput.trim();
    if (!val || form.skills.includes(val)) return;
    setForm((prev) => ({ ...prev, skills: [...prev.skills, val] }));
    setSkillInput('');
  };

  const addCert = () => {
    const val = certInput.trim();
    if (!val || form.certificates.includes(val)) return;
    setForm((prev) => ({ ...prev, certificates: [...prev.certificates, val] }));
    setCertInput('');
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Tên CV không được để trống';
    if (!form.fullName.trim()) next.fullName = 'Họ tên không được để trống';
    if (!form.email.trim()) next.email = 'Email không được để trống';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const payload = {
      ...form,
      name: form.name.trim(),
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      educations: form.educations.filter((x) => x.school.trim()),
      experiences: form.experiences.filter((x) => x.company.trim()),
    };
    try {
      if (isEdit) {
        await cvApi.update(id, payload);
        toast.success('Cập nhật CV thành công');
      } else {
        await cvApi.create(payload);
        toast.success('Tạo CV thành công');
      }
      navigate('/candidate/cvs');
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
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#141715]">
          {isEdit ? 'Chỉnh sửa CV' : 'Tạo CV mới'}
        </h1>
        <Link to="/candidate/cvs" className="text-sm font-medium text-[#434A46] hover:text-[#0E6648]">
          ← Danh sách CV
        </Link>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-[14px] border border-[var(--color-border)] bg-white p-5"
        >
          <Input
            label="Tên CV"
            required
            placeholder="Ví dụ: CV Java Backend"
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            error={errors.name}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Họ và tên"
              required
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              error={errors.fullName}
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
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
            />
            <Input
              label="Địa chỉ"
              value={form.address}
              onChange={(e) => updateField('address', e.target.value)}
            />
            <Input
              label="Vị trí mong muốn"
              placeholder="Ví dụ: Backend Developer"
              value={form.desiredPosition}
              onChange={(e) => updateField('desiredPosition', e.target.value)}
            />
            <Select
              label="Ngành nghề"
              value={form.occupationId}
              onChange={(e) => updateField('occupationId', e.target.value)}
              placeholder="Chọn ngành nghề"
              options={occupations.map((o) => ({ value: o.id, label: o.name }))}
            />
          </div>

          <Textarea
            label="Mục tiêu nghề nghiệp"
            rows={3}
            value={form.careerObjective}
            onChange={(e) => updateField('careerObjective', e.target.value)}
          />

          <fieldset className="space-y-3 rounded-[10px] border border-[var(--color-border)] p-4">
            <legend className="px-1 text-sm font-semibold text-[#141715]">Kinh nghiệm làm việc</legend>
            {form.experiences.map((exp, idx) => (
              <div key={idx} className="space-y-3 rounded-[8px] bg-[#F7F7F4] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#59615D] tabular-nums">
                    Kinh nghiệm #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        experiences: p.experiences.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label="Xóa kinh nghiệm"
                    className="text-rose-700 hover:text-rose-800 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    label="Công ty"
                    value={exp.company}
                    onChange={(e) => updateArrayItem('experiences', idx, 'company', e.target.value)}
                  />
                  <Input
                    label="Vị trí"
                    value={exp.position}
                    onChange={(e) => updateArrayItem('experiences', idx, 'position', e.target.value)}
                  />
                  <Input
                    label="Từ"
                    placeholder="01/2023"
                    value={exp.from}
                    onChange={(e) => updateArrayItem('experiences', idx, 'from', e.target.value)}
                  />
                  <Input
                    label="Đến"
                    placeholder="Hiện tại"
                    value={exp.to}
                    onChange={(e) => updateArrayItem('experiences', idx, 'to', e.target.value)}
                  />
                </div>
                <Textarea
                  label="Mô tả công việc"
                  rows={2}
                  value={exp.description}
                  onChange={(e) => updateArrayItem('experiences', idx, 'description', e.target.value)}
                />
              </div>
            ))}
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setForm((p) => ({ ...p, experiences: [...p.experiences, { ...EMPTY_EXP }] }))
              }
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Thêm kinh nghiệm
            </Button>
          </fieldset>

          <fieldset className="space-y-3 rounded-[10px] border border-[var(--color-border)] p-4">
            <legend className="px-1 text-sm font-semibold text-[#141715]">Học vấn</legend>
            {form.educations.map((edu, idx) => (
              <div key={idx} className="space-y-3 rounded-[8px] bg-[#F7F7F4] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#59615D] tabular-nums">
                    Học vấn #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        educations: p.educations.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label="Xóa học vấn"
                    className="text-rose-700 hover:text-rose-800 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    label="Trường"
                    value={edu.school}
                    onChange={(e) => updateArrayItem('educations', idx, 'school', e.target.value)}
                  />
                  <Input
                    label="Chuyên ngành"
                    value={edu.major}
                    onChange={(e) => updateArrayItem('educations', idx, 'major', e.target.value)}
                  />
                  <Input
                    label="Từ năm"
                    placeholder="2019"
                    value={edu.from}
                    onChange={(e) => updateArrayItem('educations', idx, 'from', e.target.value)}
                  />
                  <Input
                    label="Đến năm"
                    placeholder="2023"
                    value={edu.to}
                    onChange={(e) => updateArrayItem('educations', idx, 'to', e.target.value)}
                  />
                </div>
                <Textarea
                  label="Ghi chú"
                  rows={2}
                  value={edu.description}
                  onChange={(e) => updateArrayItem('educations', idx, 'description', e.target.value)}
                />
              </div>
            ))}
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setForm((p) => ({ ...p, educations: [...p.educations, { ...EMPTY_EDU }] }))
              }
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Thêm học vấn
            </Button>
          </fieldset>

          <div className="space-y-2">
            <label htmlFor="cv-skill-input" className="text-sm font-medium text-[#141715]">
              Kỹ năng
            </label>
            <div className="flex gap-2">
              <input
                id="cv-skill-input"
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Nhập kỹ năng rồi nhấn Thêm (VD: Java, Spring Boot)"
                className="flex-1 rounded-[8px] border border-[#C5C8C4] px-3 py-2 text-sm text-[#141715] placeholder:text-[#666E6A]"
              />
              <Button variant="secondary" onClick={addSkill}>
                Thêm
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {form.skills.map((s, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 rounded-[6px] border border-[#C6E3D6] bg-[#E9F4EF] px-2.5 py-1 text-xs font-medium text-[#0A4F37]"
                >
                  {s}
                  <button
                    type="button"
                    aria-label={`Xóa kỹ năng ${s}`}
                    onClick={() =>
                      setForm((p) => ({ ...p, skills: p.skills.filter((_, i) => i !== idx) }))
                    }
                    className="ml-1 text-[#0E6648] hover:text-rose-700 cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="cv-cert-input" className="text-sm font-medium text-[#141715]">
              Chứng chỉ
            </label>
            <div className="flex gap-2">
              <input
                id="cv-cert-input"
                type="text"
                value={certInput}
                onChange={(e) => setCertInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    addCert();
                  }
                }}
                placeholder="Ví dụ: IELTS 7.0, AWS Certified..."
                className="flex-1 rounded-[8px] border border-[#C5C8C4] px-3 py-2 text-sm text-[#141715] placeholder:text-[#666E6A]"
              />
              <Button variant="secondary" onClick={addCert}>
                Thêm
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {form.certificates.map((c, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 rounded-[6px] bg-[#F0F0EC] px-2.5 py-1 text-xs font-medium text-[#141715]"
                >
                  {c}
                  <button
                    type="button"
                    aria-label={`Xóa chứng chỉ ${c}`}
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        certificates: p.certificates.filter((_, i) => i !== idx),
                      }))
                    }
                    className="ml-1 text-[#59615D] hover:text-rose-700 cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => navigate('/candidate/cvs')}>
              Hủy
            </Button>
            <Button type="submit" variant="accent" loading={saving}>
              {isEdit ? 'Lưu thay đổi' : 'Tạo CV'}
            </Button>
          </div>
        </form>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-[#434A46]">Xem trước CV</h2>
          <div className="lg:sticky lg:top-22">
            <CvPreviewCard cv={form} />
          </div>
        </div>
      </div>
    </div>
  );
}
