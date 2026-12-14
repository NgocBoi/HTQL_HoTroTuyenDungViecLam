package vn.htqltd.modules.admin.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.htqltd.common.PageResponse;
import vn.htqltd.common.enums.CompanyStatus;
import vn.htqltd.common.enums.JobStatus;
import vn.htqltd.common.enums.Role;
import vn.htqltd.common.enums.UserStatus;
import vn.htqltd.modules.admin.dto.AdminStatisticsDto;
import vn.htqltd.modules.admin.dto.AdminStatusRequests;
import vn.htqltd.modules.admin.service.AdminService;
import vn.htqltd.modules.audit.dto.AuditLogDto;
import vn.htqltd.modules.audit.service.AuditService;
import vn.htqltd.modules.company.dto.CompanyDto;
import vn.htqltd.modules.job.dto.JobDetailDto;
import vn.htqltd.modules.job.dto.JobStatusRequest;
import vn.htqltd.modules.job.dto.JobSummaryDto;
import vn.htqltd.modules.user.dto.UserDto;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final AuditService auditService;

    @GetMapping("/statistics")
    public ResponseEntity<AdminStatisticsDto> getStatistics() {
        return ResponseEntity.ok(adminService.getStatistics());
    }

    @GetMapping("/users")
    public ResponseEntity<PageResponse<UserDto>> listUsers(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) UserStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.listUsers(keyword, role, status, page, size));
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<UserDto> updateUserStatus(
            @PathVariable String id,
            @Valid @RequestBody AdminStatusRequests.UserStatusRequest request) {
        return ResponseEntity.ok(adminService.updateUserStatus(id, request.getStatus()));
    }

    @GetMapping("/companies")
    public ResponseEntity<PageResponse<CompanyDto>> listCompanies(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) CompanyStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.listCompanies(keyword, status, page, size));
    }

    @PatchMapping("/companies/{id}/status")
    public ResponseEntity<CompanyDto> updateCompanyStatus(
            @PathVariable String id,
            @Valid @RequestBody AdminStatusRequests.CompanyStatusRequest request) {
        return ResponseEntity.ok(adminService.updateCompanyStatus(id, request.getStatus()));
    }

    @GetMapping("/jobs")
    public ResponseEntity<PageResponse<JobSummaryDto>> listJobs(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) JobStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.listJobs(keyword, status, page, size));
    }

    @PatchMapping("/jobs/{id}/status")
    public ResponseEntity<JobDetailDto> updateJobStatus(
            @PathVariable String id,
            @Valid @RequestBody JobStatusRequest request) {
        return ResponseEntity.ok(adminService.updateJobStatus(id, request));
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<PageResponse<AuditLogDto>> listAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(auditService.listLogs(page, size));
    }
}
