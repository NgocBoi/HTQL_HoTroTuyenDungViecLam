package vn.htqltd.modules.admin.service;

import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;
import vn.htqltd.common.PageResponse;
import vn.htqltd.common.TextNormalizer;
import vn.htqltd.common.enums.ApplicationStatus;
import vn.htqltd.common.enums.CompanyStatus;
import vn.htqltd.common.enums.JobStatus;
import vn.htqltd.common.enums.Role;
import vn.htqltd.common.enums.UserStatus;
import vn.htqltd.exception.BusinessException;
import vn.htqltd.modules.admin.dto.AdminStatisticsDto;
import vn.htqltd.modules.application.repository.ApplicationRepository;
import vn.htqltd.modules.audit.service.AuditService;
import vn.htqltd.modules.company.document.Company;
import vn.htqltd.modules.company.dto.CompanyDto;
import vn.htqltd.modules.company.repository.CompanyRepository;
import vn.htqltd.modules.job.document.JobPosting;
import vn.htqltd.modules.job.dto.JobDetailDto;
import vn.htqltd.modules.job.dto.JobStatusRequest;
import vn.htqltd.modules.job.dto.JobSummaryDto;
import vn.htqltd.modules.job.repository.JobPostingRepository;
import vn.htqltd.modules.notification.event.CompanyStatusChangedEvent;
import vn.htqltd.modules.notification.event.JobHiddenByAdminEvent;
import vn.htqltd.modules.user.document.User;
import vn.htqltd.modules.user.dto.UserDto;
import vn.htqltd.modules.user.repository.UserRepository;
import vn.htqltd.security.SecurityUtils;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final JobPostingRepository jobPostingRepository;
    private final ApplicationRepository applicationRepository;
    private final AuditService auditService;
    private final MongoTemplate mongoTemplate;
    private final ApplicationEventPublisher eventPublisher;

    public AdminStatisticsDto getStatistics() {
        long candidates = userRepository.countByRole(Role.CANDIDATE);
        long employers = userRepository.countByRole(Role.EMPLOYER);
        long admins = userRepository.countByRole(Role.ADMIN);

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (ApplicationStatus st : ApplicationStatus.values()) {
            byStatus.put(st.name(), applicationRepository.countByStatusAndDeletedFalse(st));
        }

        return AdminStatisticsDto.builder()
                .totalUsers(candidates + employers + admins)
                .candidates(candidates)
                .employers(employers)
                .admins(admins)
                .totalCompanies(companyRepository.countByDeletedFalse())
                .pendingCompanies(companyRepository.countByStatusAndDeletedFalse(CompanyStatus.PENDING))
                .activeCompanies(companyRepository.countByStatusAndDeletedFalse(CompanyStatus.ACTIVE))
                .totalJobs(jobPostingRepository.countByDeletedFalse())
                .openJobs(jobPostingRepository.countByStatusAndExpiryDateGreaterThanEqualAndCompanyActiveTrueAndDeletedFalse(
                        JobStatus.OPEN, LocalDate.now()))
                .totalApplications(applicationRepository.countByDeletedFalse())
                .applicationsByStatus(byStatus)
                .build();
    }

    public PageResponse<UserDto> listUsers(String keyword, Role role, UserStatus status, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(50, Math.max(1, size));

        List<Criteria> filters = new ArrayList<>();
        filters.add(Criteria.where("deleted").is(false));
        if (role != null) {
            filters.add(Criteria.where("role").is(role));
        }
        if (status != null) {
            filters.add(Criteria.where("status").is(status));
        }
        if (keyword != null && !keyword.isBlank()) {
            String pattern = Pattern.quote(keyword.trim());
            filters.add(new Criteria().orOperator(
                    Criteria.where("fullName").regex(pattern, "i"),
                    Criteria.where("email").regex(pattern, "i")
            ));
        }

        Criteria combined = new Criteria().andOperator(filters.toArray(Criteria[]::new));
        long total = mongoTemplate.count(new Query(combined), User.class);
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));
        List<User> users = mongoTemplate.find(new Query(combined).with(pageable), User.class);

        return PageResponse.of(users.stream().map(UserDto::from).toList(), safePage, safeSize, total);
    }

    public UserDto updateUserStatus(String id, UserStatus status) {
        String currentAdminId = SecurityUtils.requireCurrentUserId();
        if (currentAdminId.equals(id)) {
            throw BusinessException.badRequest("BAD_REQUEST", "Không thể tự thay đổi trạng thái tài khoản của chính mình");
        }

        User user = userRepository.findById(id)
                .filter(u -> !u.isDeleted())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy người dùng"));

        UserStatus previous = user.getStatus();
        user.setStatus(status);
        user = userRepository.save(user);

        auditService.record(
                "UPDATE_USER_STATUS",
                "USER",
                user.getId(),
                "Đổi trạng thái người dùng " + user.getEmail() + ": " + previous + " -> " + status
        );

        return UserDto.from(user);
    }

    public PageResponse<CompanyDto> listCompanies(String keyword, CompanyStatus status, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(50, Math.max(1, size));

        List<Criteria> filters = new ArrayList<>();
        filters.add(Criteria.where("deleted").is(false));
        if (status != null) {
            filters.add(Criteria.where("status").is(status));
        }
        String norm = TextNormalizer.normalize(keyword);
        if (!norm.isEmpty()) {
            filters.add(Criteria.where("searchName").regex(Pattern.quote(norm)));
        }

        Criteria combined = new Criteria().andOperator(filters.toArray(Criteria[]::new));
        long total = mongoTemplate.count(new Query(combined), Company.class);
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));
        List<Company> companies = mongoTemplate.find(new Query(combined).with(pageable), Company.class);

        LocalDate today = LocalDate.now();
        List<CompanyDto> dtos = companies.stream()
                .map(c -> CompanyDto.from(
                        c,
                        jobPostingRepository.countByCompanyIdAndStatusAndExpiryDateGreaterThanEqualAndDeletedFalse(
                                c.getId(), JobStatus.OPEN, today),
                        false))
                .toList();

        return PageResponse.of(dtos, safePage, safeSize, total);
    }

    public CompanyDto updateCompanyStatus(String id, CompanyStatus status) {
        Company company = companyRepository.findById(id)
                .filter(c -> !c.isDeleted())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy công ty"));

        CompanyStatus previous = company.getStatus();
        company.setStatus(status);
        company = companyRepository.save(company);

        boolean active = status == CompanyStatus.ACTIVE;
        mongoTemplate.updateMulti(
                Query.query(Criteria.where("companyId").is(company.getId()).and("deleted").is(false)),
                new Update().set("companyActive", active),
                JobPosting.class
        );

        if (previous != status) {
            eventPublisher.publishEvent(new CompanyStatusChangedEvent(
                    company.getId(), company.getName(), company.getOwnerIds(), status));
        }

        auditService.record(
                "UPDATE_COMPANY_STATUS",
                "COMPANY",
                company.getId(),
                "Đổi trạng thái công ty \"" + company.getName() + "\": " + previous + " -> " + status
        );

        long openJobs = jobPostingRepository.countByCompanyIdAndStatusAndExpiryDateGreaterThanEqualAndDeletedFalse(
                company.getId(), JobStatus.OPEN, LocalDate.now());
        return CompanyDto.from(company, openJobs, false);
    }

    public PageResponse<JobSummaryDto> listJobs(String keyword, JobStatus status, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(50, Math.max(1, size));

        List<Criteria> filters = new ArrayList<>();
        filters.add(Criteria.where("deleted").is(false));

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

        return PageResponse.of(jobs.stream().map(j -> JobSummaryDto.from(j, false)).toList(), safePage, safeSize, total);
    }

    public JobDetailDto updateJobStatus(String id, JobStatusRequest request) {
        JobPosting job = jobPostingRepository.findById(id)
                .filter(j -> !j.isDeleted())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy tin tuyển dụng"));

        JobStatus current = job.effectiveStatus();
        JobStatus target = request.getStatus();
        if (!current.canAdminTransitionTo(target)) {
            throw BusinessException.badRequest(
                    "INVALID_STATUS_TRANSITION",
                    "Quản trị viên không thể chuyển trạng thái tin từ " + current + " sang " + target
            );
        }

        String reason = trimToNull(request.getReason());
        job.setStatus(target);
        if (target == JobStatus.HIDDEN) {
            job.setHiddenReason(reason);
        } else {
            job.setHiddenReason(null);
        }
        job = jobPostingRepository.save(job);

        Company company = companyRepository.findById(job.getCompanyId()).orElse(null);
        if (target == JobStatus.HIDDEN && company != null) {
            eventPublisher.publishEvent(new JobHiddenByAdminEvent(
                    job.getId(), job.getTitle(), company.getOwnerIds(), reason));
        }

        auditService.record(
                "UPDATE_JOB_STATUS",
                "JOB",
                job.getId(),
                "Đổi trạng thái tin \"" + job.getTitle() + "\": " + current + " -> " + target
                        + (reason != null ? " (Lý do: " + reason + ")" : "")
        );

        CompanyDto companyDto = company == null ? null : CompanyDto.from(
                company,
                jobPostingRepository.countByCompanyIdAndStatusAndExpiryDateGreaterThanEqualAndDeletedFalse(
                        company.getId(), JobStatus.OPEN, LocalDate.now()),
                false
        );
        return JobDetailDto.from(job, companyDto, false, false);
    }

    private String trimToNull(String val) {
        if (val == null) {
            return null;
        }
        String trimmed = val.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
