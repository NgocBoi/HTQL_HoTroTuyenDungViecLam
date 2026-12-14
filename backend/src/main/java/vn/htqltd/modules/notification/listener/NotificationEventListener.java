package vn.htqltd.modules.notification.listener;

import lombok.RequiredArgsConstructor;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import vn.htqltd.common.enums.ApplicationStatus;
import vn.htqltd.common.enums.CompanyStatus;
import vn.htqltd.common.enums.NotificationType;
import vn.htqltd.modules.notification.event.ApplicationCreatedEvent;
import vn.htqltd.modules.notification.event.ApplicationStatusChangedEvent;
import vn.htqltd.modules.notification.event.CompanyStatusChangedEvent;
import vn.htqltd.modules.notification.event.JobHiddenByAdminEvent;
import vn.htqltd.modules.notification.event.JobPublishedEvent;
import vn.htqltd.modules.notification.service.NotificationService;
import vn.htqltd.modules.saved.document.FollowedCompany;
import vn.htqltd.modules.saved.repository.FollowedCompanyRepository;

import java.util.List;

@Component
@RequiredArgsConstructor
public class NotificationEventListener {

    private final NotificationService notificationService;
    private final FollowedCompanyRepository followedCompanyRepository;

    @EventListener
    public void onApplicationCreated(ApplicationCreatedEvent event) {
        if (event.ownerIds() == null) {
            return;
        }
        String title = "Hồ sơ ứng tuyển mới";
        String content = event.candidateName() + " đã ứng tuyển vào vị trí " + event.jobTitle();
        String link = "/employer/applications/" + event.applicationId();
        for (String ownerId : event.ownerIds()) {
            notificationService.create(ownerId, NotificationType.NEW_APPLICATION, title, content, link);
        }
    }

    @EventListener
    public void onApplicationStatusChanged(ApplicationStatusChangedEvent event) {
        String statusLabel = applicationStatusLabel(event.newStatus());
        StringBuilder content = new StringBuilder("Hồ sơ ứng tuyển vị trí ")
                .append(event.jobTitle())
                .append(" tại ")
                .append(event.companyName())
                .append(" đã chuyển sang trạng thái: ")
                .append(statusLabel);
        if (event.note() != null && !event.note().isBlank()) {
            content.append(". Ghi chú: ").append(event.note());
        }
        notificationService.create(
                event.candidateId(),
                NotificationType.APPLICATION_STATUS,
                "Cập nhật trạng thái hồ sơ",
                content.toString(),
                "/candidate/applications"
        );
    }

    @EventListener
    public void onCompanyStatusChanged(CompanyStatusChangedEvent event) {
        if (event.ownerIds() == null) {
            return;
        }
        String statusLabel = switch (event.newStatus()) {
            case ACTIVE -> "đã được duyệt hoạt động";
            case SUSPENDED -> "đã bị đình chỉ";
            case PENDING -> "đang chờ duyệt";
        };
        String content = "Hồ sơ công ty " + event.companyName() + " " + statusLabel + ".";
        for (String ownerId : event.ownerIds()) {
            notificationService.create(ownerId, NotificationType.SYSTEM, "Cập nhật trạng thái công ty", content, "/employer/company");
        }
    }

    @EventListener
    public void onJobHiddenByAdmin(JobHiddenByAdminEvent event) {
        if (event.ownerIds() == null) {
            return;
        }
        String reason = (event.reason() != null && !event.reason().isBlank())
                ? " Lý do: " + event.reason()
                : "";
        String content = "Tin tuyển dụng \"" + event.jobTitle() + "\" đã bị quản trị viên tạm ẩn." + reason;
        for (String ownerId : event.ownerIds()) {
            notificationService.create(ownerId, NotificationType.SYSTEM, "Tin tuyển dụng bị tạm ẩn", content, "/employer/jobs");
        }
    }

    @EventListener
    public void onJobPublished(JobPublishedEvent event) {
        List<FollowedCompany> followers = followedCompanyRepository.findByCompanyId(event.companyId());
        if (followers.isEmpty()) {
            return;
        }
        String title = event.companyName() + " vừa đăng tin mới";
        String content = "Vị trí mới đang tuyển: " + event.jobTitle();
        String link = "/jobs/" + event.jobId();
        for (FollowedCompany follower : followers) {
            notificationService.create(follower.getUserId(), NotificationType.NEW_JOB, title, content, link);
        }
    }

    private String applicationStatusLabel(ApplicationStatus status) {
        if (status == null) {
            return "";
        }
        return switch (status) {
            case PENDING -> "Chờ xử lý";
            case REVIEWING -> "Đang xem xét";
            case SHORTLISTED -> "Tiềm năng";
            case INTERVIEW -> "Mời phỏng vấn";
            case ACCEPTED -> "Được tuyển";
            case REJECTED -> "Không được tuyển";
            case WITHDRAWN -> "Đã rút";
        };
    }
}
