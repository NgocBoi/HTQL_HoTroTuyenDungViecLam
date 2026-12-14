package vn.htqltd.modules.notification.event;

import java.util.List;

public record JobHiddenByAdminEvent(
        String jobId,
        String jobTitle,
        List<String> ownerIds,
        String reason
) {}
