package vn.htqltd.modules.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import vn.htqltd.common.enums.ApplicationStatus;
import vn.htqltd.common.enums.Role;
import vn.htqltd.modules.application.document.Application;
import vn.htqltd.modules.cv.dto.CvDto;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationDto {
    private String id;
    private String jobId;
    private String jobTitle;
    private String companyId;
    private String companyName;
    private String companyLogoUrl;
    private String candidateId;
    private String candidateName;
    private String candidateEmail;
    private String candidatePhone;
    private String cvId;
    private String cvName;
    private CvDto cvSnapshot;
    private String coverLetter;
    private ApplicationStatus status;
    private List<Application.StatusHistoryItem> statusHistory;
    private List<ApplicationStatus> allowedNextStatuses;
    private boolean canWithdraw;
    private Instant createdAt;
    private Instant updatedAt;

    public static ApplicationDto from(Application app, Role viewerRole, boolean includeDetails) {
        List<ApplicationStatus> nextStatuses = (viewerRole == Role.EMPLOYER || viewerRole == Role.ADMIN)
                ? app.getStatus().allowedNextStatuses()
                : List.of();
        boolean withdrawable = viewerRole == Role.CANDIDATE && app.getStatus() == ApplicationStatus.PENDING;

        return ApplicationDto.builder()
                .id(app.getId())
                .jobId(app.getJobId())
                .jobTitle(app.getJobTitle())
                .companyId(app.getCompanyId())
                .companyName(app.getCompanyName())
                .companyLogoUrl(app.getCompanyLogoUrl())
                .candidateId(app.getCandidateId())
                .candidateName(app.getCandidateName())
                .candidateEmail(app.getCandidateEmail())
                .candidatePhone(app.getCandidatePhone())
                .cvId(app.getCvId())
                .cvName(app.getCvName())
                .cvSnapshot(includeDetails ? app.getCvSnapshot() : null)
                .coverLetter(app.getCoverLetter())
                .status(app.getStatus())
                .statusHistory(app.getStatusHistory())
                .allowedNextStatuses(nextStatuses)
                .canWithdraw(withdrawable)
                .createdAt(app.getCreatedAt())
                .updatedAt(app.getUpdatedAt())
                .build();
    }
}
