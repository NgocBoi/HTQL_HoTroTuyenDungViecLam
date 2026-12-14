package vn.htqltd.modules.job.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;
import vn.htqltd.modules.company.dto.CompanyDto;
import vn.htqltd.modules.job.document.JobPosting;

import java.time.Instant;

@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class JobDetailDto extends JobSummaryDto {
    private String address;
    private String description;
    private String requirement;
    private String benefit;
    private String workingTime;
    private int hiringQuota;
    private CompanyDto company;
    private boolean applied;
    private Instant updatedAt;

    public static JobDetailDto from(JobPosting job, CompanyDto company, boolean saved, boolean applied) {
        return JobDetailDto.builder()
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
                .address(job.getAddress())
                .description(job.getDescription())
                .requirement(job.getRequirement())
                .benefit(job.getBenefit())
                .workingTime(job.getWorkingTime())
                .hiringQuota(job.getHiringQuota())
                .company(company)
                .applied(applied)
                .updatedAt(job.getUpdatedAt())
                .build();
    }
}
