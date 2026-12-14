package vn.htqltd.modules.notification.event;

import java.util.List;

public record ApplicationCreatedEvent(
        String applicationId,
        String jobId,
        String jobTitle,
        String companyId,
        String candidateName,
        List<String> ownerIds
) {}
