package vn.htqltd.modules.notification.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import vn.htqltd.modules.notification.document.Notification;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends MongoRepository<Notification, String> {
    Page<Notification> findByUserIdAndDeletedFalseOrderByCreatedAtDesc(String userId, Pageable pageable);
    long countByUserIdAndReadFalseAndDeletedFalse(String userId);
    Optional<Notification> findByIdAndDeletedFalse(String id);
    List<Notification> findByUserIdAndReadFalseAndDeletedFalse(String userId);
}
