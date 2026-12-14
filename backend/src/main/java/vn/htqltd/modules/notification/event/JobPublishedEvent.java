package vn.htqltd.modules.notification.event;

public record JobPublishedEvent(
        String jobId,
        String jobTitle,
        String companyId,
        String companyName
) {}
