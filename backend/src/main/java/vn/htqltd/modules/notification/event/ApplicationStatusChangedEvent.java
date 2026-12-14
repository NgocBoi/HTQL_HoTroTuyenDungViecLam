package vn.htqltd.modules.notification.event;

import vn.htqltd.common.enums.ApplicationStatus;

public record ApplicationStatusChangedEvent(
        String applicationId,
        String candidateId,
        String jobTitle,
        String companyName,
        ApplicationStatus newStatus,
        String note
) {}
