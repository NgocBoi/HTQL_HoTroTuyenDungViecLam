package vn.htqltd.modules.saved.service;

import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import vn.htqltd.common.PageResponse;
import vn.htqltd.common.enums.JobStatus;
import vn.htqltd.exception.BusinessException;
import vn.htqltd.modules.company.document.Company;
import vn.htqltd.modules.company.dto.CompanyDto;
import vn.htqltd.modules.company.repository.CompanyRepository;
import vn.htqltd.modules.job.document.JobPosting;
import vn.htqltd.modules.job.dto.JobSummaryDto;
import vn.htqltd.modules.job.repository.JobPostingRepository;
import vn.htqltd.modules.saved.document.FollowedCompany;
import vn.htqltd.modules.saved.document.SavedJob;
import vn.htqltd.modules.saved.repository.FollowedCompanyRepository;
import vn.htqltd.modules.saved.repository.SavedJobRepository;
import vn.htqltd.security.SecurityUtils;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SavedService {

    private final SavedJobRepository savedJobRepository;
    private final FollowedCompanyRepository followedCompanyRepository;
    private final JobPostingRepository jobPostingRepository;
    private final CompanyRepository companyRepository;

    public PageResponse<JobSummaryDto> getSavedJobs(int page, int size) {
        String userId = SecurityUtils.requireCurrentUserId();
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)));
        Page<SavedJob> savedPage = savedJobRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);

        List<String> jobIds = savedPage.getContent().stream().map(SavedJob::getJobId).toList();
        Map<String, JobPosting> jobMap = jobIds.isEmpty()
                ? Map.of()
                : jobPostingRepository.findAllById(jobIds).stream()
                .filter(j -> !j.isDeleted())
                .collect(Collectors.toMap(JobPosting::getId, Function.identity()));

        List<JobSummaryDto> dtos = jobIds.stream()
                .map(jobMap::get)
                .filter(Objects::nonNull)
                .map(job -> JobSummaryDto.from(job, true))
                .toList();

        return PageResponse.of(dtos, savedPage.getNumber(), savedPage.getSize(), savedPage.getTotalElements());
    }

    public void saveJob(String jobId) {
        String userId = SecurityUtils.requireCurrentUserId();
        jobPostingRepository.findById(jobId)
                .filter(j -> !j.isDeleted())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy tin tuyển dụng"));

        if (savedJobRepository.existsByUserIdAndJobId(userId, jobId)) {
            return;
        }
        try {
            savedJobRepository.save(SavedJob.builder()
                    .userId(userId)
                    .jobId(jobId)
                    .build());
        } catch (DuplicateKeyException ignored) {
            // Idempotent
        }
    }

    public void unsaveJob(String jobId) {
        String userId = SecurityUtils.requireCurrentUserId();
        savedJobRepository.deleteByUserIdAndJobId(userId, jobId);
    }

    public PageResponse<CompanyDto> getFollowedCompanies(int page, int size) {
        String userId = SecurityUtils.requireCurrentUserId();
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)));
        Page<FollowedCompany> followedPage = followedCompanyRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);

        List<String> companyIds = followedPage.getContent().stream().map(FollowedCompany::getCompanyId).toList();
        Map<String, Company> companyMap = companyIds.isEmpty()
                ? Map.of()
                : companyRepository.findAllById(companyIds).stream()
                .filter(c -> !c.isDeleted())
                .collect(Collectors.toMap(Company::getId, Function.identity()));

        LocalDate today = LocalDate.now();
        List<CompanyDto> dtos = companyIds.stream()
                .map(companyMap::get)
                .filter(Objects::nonNull)
                .map(c -> CompanyDto.from(
                        c,
                        jobPostingRepository.countByCompanyIdAndStatusAndExpiryDateGreaterThanEqualAndDeletedFalse(
                                c.getId(), JobStatus.OPEN, today),
                        true))
                .toList();

        return PageResponse.of(dtos, followedPage.getNumber(), followedPage.getSize(), followedPage.getTotalElements());
    }

    public void followCompany(String companyId) {
        String userId = SecurityUtils.requireCurrentUserId();
        companyRepository.findById(companyId)
                .filter(c -> !c.isDeleted())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy công ty"));

        if (followedCompanyRepository.existsByUserIdAndCompanyId(userId, companyId)) {
            return;
        }
        try {
            followedCompanyRepository.save(FollowedCompany.builder()
                    .userId(userId)
                    .companyId(companyId)
                    .build());
        } catch (DuplicateKeyException ignored) {
            // Idempotent
        }
    }

    public void unfollowCompany(String companyId) {
        String userId = SecurityUtils.requireCurrentUserId();
        followedCompanyRepository.deleteByUserIdAndCompanyId(userId, companyId);
    }
}
