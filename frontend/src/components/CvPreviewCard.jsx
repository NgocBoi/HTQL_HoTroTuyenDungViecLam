import { Award, Briefcase, GraduationCap, Mail, MapPin, Phone, Wrench } from 'lucide-react';

export default function CvPreviewCard({ cv }) {
  if (!cv) return null;

  return (
    <div className="rounded-[14px] border border-[var(--color-border)] bg-white p-6">
      <div className="border-b border-[var(--color-border)] pb-4">
        <h2 className="text-xl font-bold text-[#141715]">{cv.fullName || 'Họ và tên'}</h2>
        {cv.desiredPosition && (
          <p className="mt-0.5 text-sm font-semibold text-[#0E6648]">{cv.desiredPosition}</p>
        )}
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#434A46]">
          {cv.email && (
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-[#59615D]" aria-hidden="true" />
              {cv.email}
            </span>
          )}
          {cv.phone && (
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Phone className="h-3.5 w-3.5 text-[#59615D]" aria-hidden="true" />
              {cv.phone}
            </span>
          )}
          {cv.address && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#59615D]" aria-hidden="true" />
              {cv.address}
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 space-y-6 text-sm">
        {cv.careerObjective && (
          <section>
            <h3 className="text-xs font-semibold tracking-wide text-[#59615D] uppercase">
              Mục tiêu nghề nghiệp
            </h3>
            <p className="mt-1.5 whitespace-pre-line text-[#141715]">{cv.careerObjective}</p>
          </section>
        )}

        {cv.experiences?.length > 0 && (
          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#59615D] uppercase">
              <Briefcase className="h-3.5 w-3.5 text-[#0E6648]" aria-hidden="true" />
              Kinh nghiệm làm việc
            </h3>
            <div className="mt-2.5 space-y-3">
              {cv.experiences.map((exp, idx) => (
                <div key={idx} className="border-l-2 border-[#0E6648]/30 pl-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-[#141715]">
                      {exp.position || 'Vị trí'} – {exp.company || 'Công ty'}
                    </p>
                    {(exp.from || exp.to) && (
                      <span className="text-xs text-[#59615D] tabular-nums">
                        {exp.from || '?'} – {exp.to || 'Hiện tại'}
                      </span>
                    )}
                  </div>
                  {exp.description && (
                    <p className="mt-1 whitespace-pre-line text-xs text-[#434A46]">
                      {exp.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {cv.educations?.length > 0 && (
          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#59615D] uppercase">
              <GraduationCap className="h-3.5 w-3.5 text-[#0E6648]" aria-hidden="true" />
              Học vấn
            </h3>
            <div className="mt-2.5 space-y-3">
              {cv.educations.map((edu, idx) => (
                <div key={idx} className="border-l-2 border-[#C5C8C4] pl-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-[#141715]">
                      {edu.school || 'Trường'} {edu.major ? `– ${edu.major}` : ''}
                    </p>
                    {(edu.from || edu.to) && (
                      <span className="text-xs text-[#59615D] tabular-nums">
                        {edu.from || '?'} – {edu.to || '?'}
                      </span>
                    )}
                  </div>
                  {edu.description && (
                    <p className="mt-1 whitespace-pre-line text-xs text-[#434A46]">
                      {edu.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {cv.skills?.length > 0 && (
          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#59615D] uppercase">
              <Wrench className="h-3.5 w-3.5 text-[#0E6648]" aria-hidden="true" />
              Kỹ năng
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {cv.skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="rounded-[6px] border border-[#C6E3D6] bg-[#E9F4EF] px-2.5 py-1 text-xs font-medium text-[#0A4F37]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {cv.certificates?.length > 0 && (
          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#59615D] uppercase">
              <Award className="h-3.5 w-3.5 text-[#0E6648]" aria-hidden="true" />
              Chứng chỉ
            </h3>
            <ul className="mt-1.5 list-inside list-disc space-y-1 text-xs text-[#434A46]">
              {cv.certificates.map((cert, idx) => (
                <li key={idx}>{cert}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
