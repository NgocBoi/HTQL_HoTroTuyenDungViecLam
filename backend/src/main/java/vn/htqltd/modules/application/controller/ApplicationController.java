package vn.htqltd.modules.application.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.htqltd.common.PageResponse;
import vn.htqltd.common.enums.ApplicationStatus;
import vn.htqltd.modules.application.dto.ApplicationDto;
import vn.htqltd.modules.application.dto.ApplicationStatusRequest;
import vn.htqltd.modules.application.dto.ApplyRequest;
import vn.htqltd.modules.application.service.ApplicationService;

@RestController
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    @PostMapping("/api/applications")
    public ResponseEntity<ApplicationDto> apply(@Valid @RequestBody ApplyRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(applicationService.apply(request));
    }

    @GetMapping("/api/applications/me")
    public ResponseEntity<PageResponse<ApplicationDto>> getMyApplications(
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(applicationService.getMyApplications(status, page, size));
    }

    @PatchMapping("/api/applications/{id}/withdraw")
    public ResponseEntity<ApplicationDto> withdraw(@PathVariable String id) {
        return ResponseEntity.ok(applicationService.withdraw(id));
    }

    @GetMapping("/api/jobs/{id}/applications")
    public ResponseEntity<PageResponse<ApplicationDto>> getByJob(
            @PathVariable String id,
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(applicationService.getByJob(id, status, keyword, page, size));
    }

    @GetMapping("/api/employer/applications")
    public ResponseEntity<PageResponse<ApplicationDto>> getEmployerApplications(
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String jobId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(applicationService.getEmployerApplications(status, keyword, jobId, page, size));
    }

    @GetMapping("/api/applications/{id}")
    public ResponseEntity<ApplicationDto> getById(@PathVariable String id) {
        return ResponseEntity.ok(applicationService.getById(id));
    }

    @PatchMapping("/api/applications/{id}/status")
    public ResponseEntity<ApplicationDto> updateStatus(
            @PathVariable String id,
            @Valid @RequestBody ApplicationStatusRequest request) {
        return ResponseEntity.ok(applicationService.updateStatus(id, request));
    }
}
