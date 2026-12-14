package vn.htqltd.modules.notification.event;

import vn.htqltd.common.enums.CompanyStatus;

import java.util.List;

public record CompanyStatusChangedEvent(
        String companyId,
        String companyName,
        List<String> ownerIds,
        CompanyStatus newStatus
) {}
