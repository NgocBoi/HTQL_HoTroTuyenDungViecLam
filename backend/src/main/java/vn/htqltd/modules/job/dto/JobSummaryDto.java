package vn.htqltd.modules.job.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;
import vn.htqltd.common.enums.EmploymentType;
import vn.htqltd.common.enums.Experience;
import vn.htqltd.common.enums.JobStatus;
import vn.htqltd.modules.job.document.JobPosting;

import java.time.Instant;
import java.time.LocalDate;

@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
public class JobSummaryDto {
    private String id;
    private String title;
    private String companyId;
    private String companyName;
    private String companyLogoUrl;
    private String provinceId;
    private String provinceName;
    private String occupationId;
    private String occupationName;
    private Long salaryMin;
    private Long salaryMax;
    private boolean salaryNegotiable;
    private EmploymentType employmentType;
    private Experience experience;
    private LocalDate expiryDate;
    private JobStatus status;
    private Instant createdAt;
    private boolean saved;
    private long viewCount;
    private long applicationCount;
    private String hiddenReason;

    public static JobSummaryDto from(JobPosting job, boolean saved) {
        return JobSummaryDto.builder()
                .id(job.getId())
                .title(job.getTitle())
                .companyId(job.getCompanyId())
                .companyName(job.getCompanyName())
                .companyLogoUrl(job.getCompanyLogoUrl())
                .provinceId(job.getProvinceId())
                .provinceName(job.getProvinceName())
                .occupationId(job.getOccupationId())
                .occupationName(job.getOccupationName())
                .salaryMin(job.getSalaryMin())
                .salaryMax(job.getSalaryMax())
                .salaryNegotiable(job.isSalaryNegotiable())
                .employmentType(job.getEmploymentType())
                .experience(job.getExperience())
                .expiryDate(job.getExpiryDate())
                .status(job.effectiveStatus())
                .createdAt(job.getCreatedAt())
                .saved(saved)
                .viewCount(job.getViewCount())
                .applicationCount(job.getApplicationCount())
                .hiddenReason(job.getHiddenReason())
                .build();
    }
}
