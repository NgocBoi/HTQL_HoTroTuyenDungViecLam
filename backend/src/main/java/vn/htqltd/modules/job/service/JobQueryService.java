package vn.htqltd.modules.job.service;

import lombok.RequiredArgsConstructor;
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
import vn.htqltd.common.enums.CompanyStatus;
import vn.htqltd.common.enums.EmploymentType;
import vn.htqltd.common.enums.Experience;
import vn.htqltd.common.enums.JobStatus;
import vn.htqltd.common.enums.Role;
import vn.htqltd.exception.BusinessException;
import vn.htqltd.modules.application.repository.ApplicationRepository;
import vn.htqltd.modules.company.document.Company;
import vn.htqltd.modules.company.dto.CompanyDto;
import vn.htqltd.modules.company.repository.CompanyRepository;
import vn.htqltd.modules.company.service.CompanyAccessService;
import vn.htqltd.modules.job.document.JobPosting;
import vn.htqltd.modules.job.dto.JobDetailDto;
import vn.htqltd.modules.job.dto.JobSummaryDto;
import vn.htqltd.modules.job.repository.JobPostingRepository;
import vn.htqltd.modules.saved.document.SavedJob;
import vn.htqltd.modules.saved.repository.FollowedCompanyRepository;
import vn.htqltd.modules.saved.repository.SavedJobRepository;
import vn.htqltd.security.SecurityUtils;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JobQueryService {

    private final MongoTemplate mongoTemplate;
    private final JobPostingRepository jobPostingRepository;
    private final CompanyRepository companyRepository;
    private final SavedJobRepository savedJobRepository;
    private final ApplicationRepository applicationRepository;
    private final FollowedCompanyRepository followedCompanyRepository;
    private final CompanyAccessService companyAccessService;

    public PageResponse<JobSummaryDto> searchPublic(
            String keyword,
            String provinceId,
            String occupationId,
            Long salaryMin,
            Long salaryMax,
            Experience experience,
            EmploymentType employmentType,
            String companyId,
            String sort,
            int page,
            int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(50, Math.max(1, size));

        List<Criteria> filters = new ArrayList<>();
        filters.add(Criteria.where("deleted").is(false));
        filters.add(Criteria.where("status").is(JobStatus.OPEN));
        filters.add(Criteria.where("companyActive").is(true));
        filters.add(Criteria.where("expiryDate").gte(LocalDate.now()));

        String norm = TextNormalizer.normalize(keyword);
        if (!norm.isEmpty()) {
            filters.add(Criteria.where("searchText").regex(Pattern.quote(norm)));
        }
        if (provinceId != null && !provinceId.isBlank()) {
            filters.add(Criteria.where("provinceId").is(provinceId.trim()));
        }
        if (occupationId != null && !occupationId.isBlank()) {
            filters.add(Criteria.where("occupationId").is(occupationId.trim()));
        }
        if (companyId != null && !companyId.isBlank()) {
            filters.add(Criteria.where("companyId").is(companyId.trim()));
        }
        if (experience != null) {
            filters.add(Criteria.where("experience").is(experience));
        }
        if (employmentType != null) {
            filters.add(Criteria.where("employmentType").is(employmentType));
        }
        if (salaryMin != null || salaryMax != null) {
            filters.add(Criteria.where("salaryNegotiable").is(false));
            if (salaryMin != null) {
                filters.add(Criteria.where("salaryMax").gte(salaryMin));
            }
            if (salaryMax != null) {
                filters.add(Criteria.where("salaryMin").lte(salaryMax));
            }
        }

        Criteria combined = new Criteria().andOperator(filters.toArray(Criteria[]::new));
        long total = mongoTemplate.count(new Query(combined), JobPosting.class);

        Sort sortObj = "salary_desc".equalsIgnoreCase(sort)
                ? Sort.by(Sort.Direction.DESC, "salaryMax").and(Sort.by(Sort.Direction.DESC, "createdAt"))
                : Sort.by(Sort.Direction.DESC, "createdAt");

        Pageable pageable = PageRequest.of(safePage, safeSize, sortObj);
        List<JobPosting> jobs = mongoTemplate.find(new Query(combined).with(pageable), JobPosting.class);

        Set<String> savedIds = getSavedIdsForCurrentCandidate(jobs.stream().map(JobPosting::getId).toList());
        List<JobSummaryDto> dtos = jobs.stream()
                .map(job -> JobSummaryDto.from(job, savedIds.contains(job.getId())))
                .toList();

        return PageResponse.of(dtos, safePage, safeSize, total);
    }

    public PageResponse<JobSummaryDto> listPublicByCompany(String companyId, int page, int size) {
        Company company = companyRepository.findById(companyId)
                .filter(c -> !c.isDeleted())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy công ty"));

        boolean isAdmin = SecurityUtils.hasRole(Role.ADMIN);
        boolean isOwner = SecurityUtils.getCurrentUserId()
                .map(uid -> companyAccessService.isOwner(uid, companyId))
                .orElse(false);

        if (company.getStatus() != CompanyStatus.ACTIVE && !isAdmin && !isOwner) {
            throw BusinessException.notFound("Không tìm thấy công ty");
        }

        return searchPublic(null, null, null, null, null, null, null, companyId, "newest", page, size);
    }

    public JobDetailDto getById(String id) {
        JobPosting job = jobPostingRepository.findById(id)
                .filter(j -> !j.isDeleted())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy tin tuyển dụng"));

        boolean isAdmin = SecurityUtils.hasRole(Role.ADMIN);
        boolean isOwner = SecurityUtils.getCurrentUserId()
                .map(uid -> companyAccessService.isOwner(uid, job.getCompanyId()))
                .orElse(false);

        if (!job.isPubliclyVisible() && !isAdmin && !isOwner) {
            throw BusinessException.notFound("Không tìm thấy tin tuyển dụng");
        }

        if (job.isPubliclyVisible() && !isAdmin && !isOwner) {
            mongoTemplate.updateFirst(
                    Query.query(Criteria.where("_id").is(id)),
                    new Update().inc("viewCount", 1),
                    JobPosting.class
            );
            job.setViewCount(job.getViewCount() + 1);
        }

        CompanyDto companyDto = companyRepository.findById(job.getCompanyId())
                .filter(c -> !c.isDeleted())
                .map(c -> {
                    long openJobs = jobPostingRepository.countByCompanyIdAndStatusAndExpiryDateGreaterThanEqualAndDeletedFalse(
                            c.getId(), JobStatus.OPEN, LocalDate.now());
                    boolean followed = SecurityUtils.hasRole(Role.CANDIDATE)
                            && SecurityUtils.getCurrentUserId()
                            .map(uid -> followedCompanyRepository.existsByUserIdAndCompanyId(uid, c.getId()))
                            .orElse(false);
                    return CompanyDto.from(c, openJobs, followed);
                })
                .orElse(null);

        boolean saved = false;
        boolean applied = false;
        if (SecurityUtils.hasRole(Role.CANDIDATE)) {
            String userId = SecurityUtils.requireCurrentUserId();
            saved = savedJobRepository.existsByUserIdAndJobId(userId, job.getId());
            applied = applicationRepository.existsByCandidateIdAndJobIdAndDeletedFalse(userId, job.getId());
        }

        return JobDetailDto.from(job, companyDto, saved, applied);
    }

    private Set<String> getSavedIdsForCurrentCandidate(List<String> jobIds) {
        if (jobIds.isEmpty() || !SecurityUtils.hasRole(Role.CANDIDATE)) {
            return Set.of();
        }
        String userId = SecurityUtils.requireCurrentUserId();
        return savedJobRepository.findByUserIdAndJobIdIn(userId, jobIds)
                .stream()
                .map(SavedJob::getJobId)
                .collect(Collectors.toSet());
    }
}
