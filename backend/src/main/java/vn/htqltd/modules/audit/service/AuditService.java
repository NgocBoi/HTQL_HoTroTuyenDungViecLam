package vn.htqltd.modules.audit.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import vn.htqltd.common.PageResponse;
import vn.htqltd.modules.audit.document.AuditLog;
import vn.htqltd.modules.audit.dto.AuditLogDto;
import vn.htqltd.modules.audit.repository.AuditLogRepository;
import vn.htqltd.security.SecurityUtils;
import vn.htqltd.security.UserPrincipal;

@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public void record(String action, String targetType, String targetId, String detail) {
        UserPrincipal actor = SecurityUtils.requireCurrentPrincipal();
        auditLogRepository.save(AuditLog.builder()
                .actorId(actor.getId())
                .actorName(actor.getFullName())
                .action(action)
                .targetType(targetType)
                .targetId(targetId)
                .detail(detail)
                .build());
    }

    public PageResponse<AuditLogDto> listLogs(int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)));
        Page<AuditLog> logs = auditLogRepository.findAllByOrderByCreatedAtDesc(pageable);
        return PageResponse.from(logs, AuditLogDto::from);
    }
}
