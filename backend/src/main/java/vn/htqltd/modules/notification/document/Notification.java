package vn.htqltd.modules.notification.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import vn.htqltd.common.BaseDocument;
import vn.htqltd.common.enums.NotificationType;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "notifications")
@CompoundIndex(name = "idx_notif_user_read_created", def = "{'userId': 1, 'read': 1, 'createdAt': -1}")
public class Notification extends BaseDocument {
    private String userId;
    private NotificationType type;
    private String title;
    private String content;
    private String link;
    @Builder.Default
    private boolean read = false;
}
