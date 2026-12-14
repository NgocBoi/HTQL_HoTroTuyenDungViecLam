package vn.htqltd.modules.job.service;

import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import vn.htqltd.common.PageResponse;
import vn.htqltd.common.TextNormalizer;
import vn.htqltd.common.enums.ApplicationStatus;
import vn.htqltd.common.enums.CompanyStatus;
import vn.htqltd.common.enums.JobStatus;
import vn.htqltd.exception.BusinessException;
import vn.htqltd.modules.application.repository.ApplicationRepository;
import vn.htqltd.modules.catalog.document.Occupation;
import vn.htqltd.modules.catalog.document.Province;
import vn.htqltd.modules.catalog.repository.OccupationRepository;
import vn.htqltd.modules.catalog.repository.ProvinceRepository;
import vn.htqltd.modules.company.document.Company;
import vn.htqltd.modules.company.dto.CompanyDto;
import vn.htqltd.modules.company.repository.CompanyRepository;
import vn.htqltd.modules.company.service.CompanyAccessService;
import vn.htqltd.modules.job.document.JobPosting;
import vn.htqltd.modules.job.dto.EmployerDashboardDto;
import vn.htqltd.modules.job.dto.JobDetailDto;
import vn.htqltd.modules.job.dto.JobRequest;
import vn.htqltd.modules.job.dto.JobStatusRequest;
import vn.htqltd.modules.job.dto.JobSummaryDto;
import vn.htqltd.modules.job.repository.JobPostingRepository;
import vn.htqltd.modules.notification.event.JobPublishedEvent;
import vn.htqltd.security.SecurityUtils;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobPostingRepository jobPostingRepository;
    private final CompanyRepository companyRepository;
    private final CompanyAccessService companyAccessService;
    private final ProvinceRepository provinceRepository;
    private final OccupationRepository occupationRepository;
    private final ApplicationRepository applicationRepository;
    private final MongoTemplate mongoTemplate;
    private final ApplicationEventPublisher eventPublisher;

    public JobDetailDto createJob(JobRequest request) {
        String userId = SecurityUtils.requireCurrentUserId();
        Company company = companyAccessService.getEmployerCompany(userId);
        if (company.getStatus() != CompanyStatus.ACTIVE) {
            throw BusinessException.forbidden("COMPANY_NOT_ACTIVE", "Công ty của bạn chưa được duyệt hoạt động");
        }

        JobStatus targetStatus = request.getStatus() == null ? JobStatus.OPEN : request.getStatus();
        if (targetStatus != JobStatus.DRAFT && targetStatus != JobStatus.OPEN) {
            throw BusinessException.badRequest("BAD_REQUEST", "Trạng thái khởi tạo chỉ có thể là DRAFT hoặc OPEN");
        }

        validateJobRequest(request);
        Province province = findProvince(request.getProvinceId());
        Occupation occupation = findOccupation(request.getOccupationId());

        String title = request.getTitle().trim();
        JobPosting job = JobPosting.builder()
                .companyId(company.getId())
                .companyName(company.getName())
                .companyLogoUrl(company.getLogoUrl())
                .companyActive(true)
                .createdBy(userId)
                .occupationId(occupation.getId())
                .occupationName(occupation.getName())
                .provinceId(province.getId())
                .provinceName(province.getName())
                .address(trimToNull(request.getAddress()))
                .title(title)
                .searchText(TextNormalizer.normalize(title + " " + company.getName() + " " + occupation.getName()))
                .salaryMin(request.isSalaryNegotiable() ? null : request.getSalaryMin())
                .salaryMax(request.isSalaryNegotiable() ? null : request.getSalaryMax())
                .salaryNegotiable(request.isSalaryNegotiable())
                .description(request.getDescription().trim())
                .requirement(request.getRequirement().trim())
                .benefit(request.getBenefit().trim())
                .workingTime(trimToNull(request.getWorkingTime()))
                .employmentType(request.getEmploymentType())
                .experience(request.getExperience())
                .hiringQuota(request.getHiringQuota())
                .expiryDate(request.getExpiryDate())
                .status(targetStatus)
                .build();

        job = jobPostingRepository.save(job);
        if (targetStatus == JobStatus.OPEN) {
            eventPublisher.publishEvent(new JobPublishedEvent(
                    job.getId(), job.getTitle(), company.getId(), company.getName()));
        }

        return toDetailDto(job, company);
    }

    public JobDetailDto updateJob(String id, JobRequest request) {
        String userId = SecurityUtils.requireCurrentUserId();
        JobPosting job = jobPostingRepository.findById(id)
                .filter(j -> !j.isDeleted())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy tin tuyển dụng"));

        Company company = companyAccessService.assertOwner(userId, job.getCompanyId());
        JobStatus currentEffective = job.effectiveStatus();
        if (currentEffective == JobStatus.CLOSED) {
            throw BusinessException.badRequest("BAD_REQUEST", "Không thể chỉnh sửa tin tuyển dụng đã đóng");
        }

        validateJobRequest(request);
        Province province = findProvince(request.getProvinceId());
        Occupation occupation = findOccupation(request.getOccupationId());

        String title = request.getTitle().trim();
        job.setTitle(title);
        job.setOccupationId(occupation.getId());
        job.setOccupationName(occupation.getName());
        job.setProvinceId(province.getId());
        job.setProvinceName(province.getName());
        job.setAddress(trimToNull(request.getAddress()));
        job.setDescription(request.getDescription().trim());
        job.setRequirement(request.getRequirement().trim());
        job.setBenefit(request.getBenefit().trim());
        job.setWorkingTime(trimToNull(request.getWorkingTime()));
        job.setSalaryNegotiable(request.isSalaryNegotiable());
        job.setSalaryMin(request.isSalaryNegotiable() ? null : request.getSalaryMin());
        job.setSalaryMax(request.isSalaryNegotiable() ? null : request.getSalaryMax());
        job.setEmploymentType(request.getEmploymentType());
        job.setExperience(request.getExperience());
        job.setHiringQuota(request.getHiringQuota());
        job.setExpiryDate(request.getExpiryDate());
        job.setSearchText(TextNormalizer.normalize(title + " " + company.getName() + " " + occupation.getName()));

        if (currentEffective == JobStatus.EXPIRED) {
            job.setStatus(JobStatus.OPEN);
        }

        job = jobPostingRepository.save(job);
        return toDetailDto(job, company);
    }

    public JobDetailDto updateStatus(String id, JobStatusRequest request) {
        String userId = SecurityUtils.requireCurrentUserId();
        JobPosting job = jobPostingRepository.findById(id)
                .filter(j -> !j.isDeleted())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy tin tuyển dụng"));

        Company company = companyAccessService.assertOwner(userId, job.getCompanyId());
        JobStatus current = job.effectiveStatus();
        JobStatus target = request.getStatus();

        if (!current.canEmployerTransitionTo(target)) {
            throw BusinessException.badRequest(
                    "INVALID_STATUS_TRANSITION",
                    "Không thể chuyển trạng thái tin từ " + current + " sang " + target
            );
        }

        if (target == JobStatus.OPEN) {
            if (company.getStatus() != CompanyStatus.ACTIVE) {
                throw BusinessException.forbidden("COMPANY_NOT_ACTIVE", "Công ty của bạn chưa được duyệt hoạt động");
            }
            if (job.getExpiryDate() == null || !job.getExpiryDate().isAfter(LocalDate.now())) {
                throw BusinessException.badRequest(
                        "BAD_REQUEST",
                        "Tin đã hết hạn, vui lòng cập nhật hạn ứng tuyển trước khi mở lại"
                );
            }
            job.setHiddenReason(null);
        }

        job.setStatus(target);
        job = jobPostingRepository.save(job);

        if (current == JobStatus.DRAFT && target == JobStatus.OPEN) {
            eventPublisher.publishEvent(new JobPublishedEvent(
                    job.getId(), job.getTitle(), company.getId(), company.getName()));
        }

        return toDetailDto(job, company);
    }

    public PageResponse<JobSummaryDto> listEmployerJobs(JobStatus status, String keyword, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(50, Math.max(1, size));

        String userId = SecurityUtils.requireCurrentUserId();
        Optional<Company> companyOpt = companyRepository.findByOwnerIdsContainingAndDeletedFalse(userId);
        if (companyOpt.isEmpty()) {
            return PageResponse.of(List.of(), safePage, safeSize, 0);
        }

        List<Criteria> filters = new ArrayList<>();
        filters.add(Criteria.where("deleted").is(false));
        filters.add(Criteria.where("companyId").is(companyOpt.get().getId()));

        LocalDate today = LocalDate.now();
        if (status != null) {
            if (status == JobStatus.EXPIRED) {
                filters.add(new Criteria().orOperator(
                        Criteria.where("status").is(JobStatus.EXPIRED),
                        Criteria.where("status").is(JobStatus.OPEN).and("expiryDate").lt(today)
                ));
            } else if (status == JobStatus.OPEN) {
                filters.add(Criteria.where("status").is(JobStatus.OPEN));
                filters.add(Criteria.where("expiryDate").gte(today));
            } else {
                filters.add(Criteria.where("status").is(status));
            }
        }

        String norm = TextNormalizer.normalize(keyword);
        if (!norm.isEmpty()) {
            filters.add(Criteria.where("searchText").regex(Pattern.quote(norm)));
        }

        Criteria combined = new Criteria().andOperator(filters.toArray(Criteria[]::new));
        long total = mongoTemplate.count(new Query(combined), JobPosting.class);

        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));
        List<JobPosting> jobs = mongoTemplate.find(new Query(combined).with(pageable), JobPosting.class);
        List<JobSummaryDto> dtos = jobs.stream().map(j -> JobSummaryDto.from(j, false)).toList();

        return PageResponse.of(dtos, safePage, safeSize, total);
    }

    public EmployerDashboardDto getEmployerDashboard() {
        String userId = SecurityUtils.requireCurrentUserId();
        Optional<Company> companyOpt = companyRepository.findByOwnerIdsContainingAndDeletedFalse(userId);
        if (companyOpt.isEmpty()) {
            return EmployerDashboardDto.builder()
                    .openJobs(0)
                    .totalJobs(0)
                    .totalApplications(0)
                    .pendingApplications(0)
                    .build();
        }
        String companyId = companyOpt.get().getId();
        long openJobs = jobPostingRepository.countByCompanyIdAndStatusAndExpiryDateGreaterThanEqualAndDeletedFalse(
                companyId, JobStatus.OPEN, LocalDate.now());
        long totalJobs = jobPostingRepository.countByCompanyIdAndDeletedFalse(companyId);
        long totalApplications = applicationRepository.countByCompanyIdAndDeletedFalse(companyId);
        long pendingApplications = applicationRepository.countByCompanyIdAndStatusAndDeletedFalse(
                companyId, ApplicationStatus.PENDING);

        return EmployerDashboardDto.builder()
                .openJobs(openJobs)
                .totalJobs(totalJobs)
                .totalApplications(totalApplications)
                .pendingApplications(pendingApplications)
                .build();
    }

    private void validateJobRequest(JobRequest request) {
        if (request.getExpiryDate() == null || !request.getExpiryDate().isAfter(LocalDate.now())) {
            throw BusinessException.badRequest("VALIDATION_ERROR", "Hạn ứng tuyển phải sau ngày hôm nay");
        }
        if (!request.isSalaryNegotiable()) {
            if (request.getSalaryMin() == null || request.getSalaryMax() == null) {
                throw BusinessException.badRequest(
                        "VALIDATION_ERROR",
                        "Vui lòng nhập mức lương tối thiểu và tối đa hoặc chọn Thỏa thuận"
                );
            }
            if (request.getSalaryMin() > request.getSalaryMax()) {
                throw BusinessException.badRequest(
                        "VALIDATION_ERROR",
                        "Mức lương tối thiểu không được lớn hơn mức lương tối đa"
                );
            }
        }
    }

    private Province findProvince(String provinceId) {
        return provinceRepository.findById(provinceId)
                .orElseThrow(() -> BusinessException.badRequest("BAD_REQUEST", "Tỉnh/thành phố không hợp lệ"));
    }

    private Occupation findOccupation(String occupationId) {
        return occupationRepository.findById(occupationId)
                .orElseThrow(() -> BusinessException.badRequest("BAD_REQUEST", "Ngành nghề không hợp lệ"));
    }

    private JobDetailDto toDetailDto(JobPosting job, Company company) {
        long openJobs = jobPostingRepository.countByCompanyIdAndStatusAndExpiryDateGreaterThanEqualAndDeletedFalse(
                company.getId(), JobStatus.OPEN, LocalDate.now());
        return JobDetailDto.from(job, CompanyDto.from(company, openJobs, false), false, false);
    }

    private String trimToNull(String val) {
        if (val == null) {
            return null;
        }
        String trimmed = val.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
