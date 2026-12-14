package vn.htqltd.modules.application.service;

import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;
import vn.htqltd.common.PageResponse;
import vn.htqltd.common.enums.ApplicationStatus;
import vn.htqltd.common.enums.CompanyStatus;
import vn.htqltd.common.enums.Role;
import vn.htqltd.exception.BusinessException;
import vn.htqltd.modules.application.document.Application;
import vn.htqltd.modules.application.dto.ApplicationDto;
import vn.htqltd.modules.application.dto.ApplicationStatusRequest;
import vn.htqltd.modules.application.dto.ApplyRequest;
import vn.htqltd.modules.application.repository.ApplicationRepository;
import vn.htqltd.modules.company.document.Company;
import vn.htqltd.modules.company.repository.CompanyRepository;
import vn.htqltd.modules.company.service.CompanyAccessService;
import vn.htqltd.modules.cv.document.Cv;
import vn.htqltd.modules.cv.dto.CvDto;
import vn.htqltd.modules.cv.repository.CvRepository;
import vn.htqltd.modules.job.document.JobPosting;
import vn.htqltd.modules.job.repository.JobPostingRepository;
import vn.htqltd.modules.notification.event.ApplicationCreatedEvent;
import vn.htqltd.modules.notification.event.ApplicationStatusChangedEvent;
import vn.htqltd.modules.user.document.User;
import vn.htqltd.modules.user.repository.UserRepository;
import vn.htqltd.security.SecurityUtils;
import vn.htqltd.security.UserPrincipal;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobPostingRepository jobPostingRepository;
    private final CompanyRepository companyRepository;
    private final CompanyAccessService companyAccessService;
    private final CvRepository cvRepository;
    private final UserRepository userRepository;
    private final MongoTemplate mongoTemplate;
    private final ApplicationEventPublisher eventPublisher;

    public ApplicationDto apply(ApplyRequest request) {
        UserPrincipal principal = SecurityUtils.requireCurrentPrincipal();
        String candidateId = principal.getId();

        User candidate = userRepository.findById(candidateId)
                .filter(u -> !u.isDeleted())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy tài khoản ứng viên"));

        JobPosting job = jobPostingRepository.findById(request.getJobId())
                .filter(j -> !j.isDeleted())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy tin tuyển dụng"));

        if (!job.isPubliclyVisible()) {
            throw BusinessException.badRequest("JOB_NOT_OPEN", "Tin tuyển dụng này hiện không nhận hồ sơ");
        }

        Company company = companyRepository.findById(job.getCompanyId())
                .filter(c -> !c.isDeleted())
                .orElseThrow(() -> BusinessException.badRequest("JOB_NOT_OPEN", "Công ty không còn hoạt động"));
        if (company.getStatus() != CompanyStatus.ACTIVE) {
            throw BusinessException.badRequest("JOB_NOT_OPEN", "Công ty hiện không nhận hồ sơ");
        }

        Cv cv = cvRepository.findByIdAndDeletedFalse(request.getCvId())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy CV"));
        if (!cv.getUserId().equals(candidateId)) {
            throw BusinessException.forbidden("FORBIDDEN", "Bạn không có quyền sử dụng CV này");
        }

        if (applicationRepository.existsByCandidateIdAndJobIdAndDeletedFalse(candidateId, job.getId())) {
            throw BusinessException.conflict("ALREADY_APPLIED", "Bạn đã ứng tuyển vào vị trí này rồi");
        }

        Application.StatusHistoryItem initialHistory = Application.StatusHistoryItem.builder()
                .from(null)
                .to(ApplicationStatus.PENDING)
                .changedBy(candidateId)
                .changedByName(candidate.getFullName())
                .note("Ứng viên nộp hồ sơ")
                .changedAt(Instant.now())
                .build();

        Application application = Application.builder()
                .candidateId(candidateId)
                .jobId(job.getId())
                .companyId(company.getId())
                .jobTitle(job.getTitle())
                .companyName(company.getName())
                .companyLogoUrl(company.getLogoUrl())
                .candidateName(candidate.getFullName())
                .candidateEmail(candidate.getEmail())
                .candidatePhone(candidate.getPhoneNumber())
                .cvId(cv.getId())
                .cvName(cv.getName())
                .cvSnapshot(CvDto.from(cv))
                .coverLetter(trimToNull(request.getCoverLetter()))
                .status(ApplicationStatus.PENDING)
                .statusHistory(new ArrayList<>(List.of(initialHistory)))
                .build();

        try {
            application = applicationRepository.save(application);
        } catch (DuplicateKeyException ex) {
            throw BusinessException.conflict("ALREADY_APPLIED", "Bạn đã ứng tuyển vào vị trí này rồi");
        }

        mongoTemplate.updateFirst(
                Query.query(Criteria.where("_id").is(job.getId())),
                new Update().inc("applicationCount", 1),
                JobPosting.class
        );

        eventPublisher.publishEvent(new ApplicationCreatedEvent(
                application.getId(),
                job.getId(),
                job.getTitle(),
                company.getId(),
                candidate.getFullName(),
                company.getOwnerIds()
        ));

        return ApplicationDto.from(application, Role.CANDIDATE, true);
    }

    public PageResponse<ApplicationDto> getMyApplications(ApplicationStatus status, int page, int size) {
        String candidateId = SecurityUtils.requireCurrentUserId();
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)));
        Page<Application> result = (status == null)
                ? applicationRepository.findByCandidateIdAndDeletedFalseOrderByCreatedAtDesc(candidateId, pageable)
                : applicationRepository.findByCandidateIdAndStatusAndDeletedFalseOrderByCreatedAtDesc(
                        candidateId, status, pageable);

        return PageResponse.from(result, app -> ApplicationDto.from(app, Role.CANDIDATE, false));
    }

    public ApplicationDto withdraw(String id) {
        UserPrincipal principal = SecurityUtils.requireCurrentPrincipal();
        Application app = applicationRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy hồ sơ ứng tuyển"));

        if (!app.getCandidateId().equals(principal.getId())) {
            throw BusinessException.forbidden("FORBIDDEN", "Bạn không có quyền thao tác trên hồ sơ này");
        }
        if (app.getStatus() != ApplicationStatus.PENDING) {
            throw BusinessException.badRequest(
                    "INVALID_STATUS_TRANSITION",
                    "Chỉ có thể rút hồ sơ khi đang ở trạng thái Chờ xử lý"
            );
        }

        ApplicationStatus previous = app.getStatus();
        app.setStatus(ApplicationStatus.WITHDRAWN);
        app.getStatusHistory().add(Application.StatusHistoryItem.builder()
                .from(previous)
                .to(ApplicationStatus.WITHDRAWN)
                .changedBy(principal.getId())
                .changedByName(principal.getFullName())
                .note("Ứng viên tự rút hồ sơ")
                .changedAt(Instant.now())
                .build());

        app = applicationRepository.save(app);
        return ApplicationDto.from(app, Role.CANDIDATE, true);
    }

    public PageResponse<ApplicationDto> getByJob(
            String jobId, ApplicationStatus status, String keyword, int page, int size) {
        UserPrincipal principal = SecurityUtils.requireCurrentPrincipal();
        JobPosting job = jobPostingRepository.findById(jobId)
                .filter(j -> !j.isDeleted())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy tin tuyển dụng"));

        if (principal.getRole() != Role.ADMIN) {
            companyAccessService.assertOwner(principal.getId(), job.getCompanyId());
        }

        return queryApplications(null, jobId, status, keyword, principal.getRole(), page, size);
    }

    public PageResponse<ApplicationDto> getEmployerApplications(
            ApplicationStatus status, String keyword, String jobId, int page, int size) {
        String userId = SecurityUtils.requireCurrentUserId();
        Optional<Company> companyOpt = companyRepository.findByOwnerIdsContainingAndDeletedFalse(userId);
        if (companyOpt.isEmpty()) {
            return PageResponse.of(List.of(), Math.max(0, page), Math.min(50, Math.max(1, size)), 0);
        }
        return queryApplications(companyOpt.get().getId(), jobId, status, keyword, Role.EMPLOYER, page, size);
    }

    public ApplicationDto getById(String id) {
        UserPrincipal principal = SecurityUtils.requireCurrentPrincipal();
        Application app = applicationRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy hồ sơ ứng tuyển"));

        boolean isAdmin = principal.getRole() == Role.ADMIN;
        boolean isCandidateOwner = principal.getRole() == Role.CANDIDATE
                && app.getCandidateId().equals(principal.getId());
        boolean isEmployerOwner = principal.getRole() == Role.EMPLOYER
                && companyAccessService.isOwner(principal.getId(), app.getCompanyId());

        if (!isAdmin && !isCandidateOwner && !isEmployerOwner) {
            throw BusinessException.forbidden("FORBIDDEN", "Bạn không có quyền xem hồ sơ ứng tuyển này");
        }

        return ApplicationDto.from(app, principal.getRole(), true);
    }

    public ApplicationDto updateStatus(String id, ApplicationStatusRequest request) {
        UserPrincipal principal = SecurityUtils.requireCurrentPrincipal();
        Application app = applicationRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy hồ sơ ứng tuyển"));

        if (principal.getRole() != Role.ADMIN) {
            companyAccessService.assertOwner(principal.getId(), app.getCompanyId());
        }

        ApplicationStatus current = app.getStatus();
        ApplicationStatus target = request.getStatus();
        if (!current.canTransitionTo(target)) {
            throw BusinessException.badRequest(
                    "INVALID_STATUS_TRANSITION",
                    "Không thể chuyển trạng thái hồ sơ từ " + current + " sang " + target
            );
        }

        String note = trimToNull(request.getNote());
        app.setStatus(target);
        app.getStatusHistory().add(Application.StatusHistoryItem.builder()
                .from(current)
                .to(target)
                .changedBy(principal.getId())
                .changedByName(principal.getFullName())
                .note(note)
                .changedAt(Instant.now())
                .build());

        app = applicationRepository.save(app);

        eventPublisher.publishEvent(new ApplicationStatusChangedEvent(
                app.getId(),
                app.getCandidateId(),
                app.getJobTitle(),
                app.getCompanyName(),
                target,
                note
        ));

        return ApplicationDto.from(app, principal.getRole(), true);
    }

    private PageResponse<ApplicationDto> queryApplications(
            String companyId,
            String jobId,
            ApplicationStatus status,
            String keyword,
            Role viewerRole,
            int page,
            int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(50, Math.max(1, size));

        List<Criteria> filters = new ArrayList<>();
        filters.add(Criteria.where("deleted").is(false));
        if (companyId != null && !companyId.isBlank()) {
            filters.add(Criteria.where("companyId").is(companyId));
        }
        if (jobId != null && !jobId.isBlank()) {
            filters.add(Criteria.where("jobId").is(jobId.trim()));
        }
        if (status != null) {
            filters.add(Criteria.where("status").is(status));
        }
        if (keyword != null && !keyword.isBlank()) {
            String pattern = Pattern.quote(keyword.trim());
            filters.add(new Criteria().orOperator(
                    Criteria.where("candidateName").regex(pattern, "i"),
                    Criteria.where("candidateEmail").regex(pattern, "i"),
                    Criteria.where("jobTitle").regex(pattern, "i")
            ));
        }

        Criteria combined = new Criteria().andOperator(filters.toArray(Criteria[]::new));
        long total = mongoTemplate.count(new Query(combined), Application.class);

        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));
        List<Application> apps = mongoTemplate.find(new Query(combined).with(pageable), Application.class);
        List<ApplicationDto> dtos = apps.stream()
                .map(a -> ApplicationDto.from(a, viewerRole, false))
                .toList();

        return PageResponse.of(dtos, safePage, safeSize, total);
    }

    private String trimToNull(String val) {
        if (val == null) {
            return null;
        }
        String trimmed = val.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
