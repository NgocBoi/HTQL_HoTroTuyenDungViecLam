package vn.htqltd.modules.notification.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import vn.htqltd.common.PageResponse;
import vn.htqltd.common.enums.NotificationType;
import vn.htqltd.exception.BusinessException;
import vn.htqltd.modules.notification.document.Notification;
import vn.htqltd.modules.notification.dto.NotificationDto;
import vn.htqltd.modules.notification.repository.NotificationRepository;
import vn.htqltd.security.SecurityUtils;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public PageResponse<NotificationDto> listMyNotifications(int page, int size) {
        String userId = SecurityUtils.requireCurrentUserId();
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)));
        Page<Notification> result = notificationRepository.findByUserIdAndDeletedFalseOrderByCreatedAtDesc(
                userId, pageable);
        return PageResponse.from(result, NotificationDto::from);
    }

    public long unreadCount() {
        String userId = SecurityUtils.requireCurrentUserId();
        return notificationRepository.countByUserIdAndReadFalseAndDeletedFalse(userId);
    }

    public void markRead(String id) {
        String userId = SecurityUtils.requireCurrentUserId();
        Notification notification = notificationRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy thông báo"));
        if (!notification.getUserId().equals(userId)) {
            throw BusinessException.forbidden("FORBIDDEN", "Bạn không có quyền thao tác trên thông báo này");
        }
        if (!notification.isRead()) {
            notification.setRead(true);
            notificationRepository.save(notification);
        }
    }

    public void markAllRead() {
        String userId = SecurityUtils.requireCurrentUserId();
        List<Notification> unread = notificationRepository.findByUserIdAndReadFalseAndDeletedFalse(userId);
        if (!unread.isEmpty()) {
            unread.forEach(n -> n.setRead(true));
            notificationRepository.saveAll(unread);
        }
    }

    public void create(String userId, NotificationType type, String title, String content, String link) {
        if (userId == null || userId.isBlank()) {
            return;
        }
        notificationRepository.save(Notification.builder()
                .userId(userId)
                .type(type)
                .title(title)
                .content(content)
                .link(link)
                .read(false)
                .build());
    }
}
