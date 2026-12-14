package vn.htqltd.modules.job.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.htqltd.common.PageResponse;
import vn.htqltd.common.enums.JobStatus;
import vn.htqltd.modules.job.dto.EmployerDashboardDto;
import vn.htqltd.modules.job.dto.JobDetailDto;
import vn.htqltd.modules.job.dto.JobRequest;
import vn.htqltd.modules.job.dto.JobStatusRequest;
import vn.htqltd.modules.job.dto.JobSummaryDto;
import vn.htqltd.modules.job.service.JobService;

@RestController
@RequiredArgsConstructor
public class EmployerJobController {

    private final JobService jobService;

    @PostMapping("/api/jobs")
    public ResponseEntity<JobDetailDto> create(@Valid @RequestBody JobRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(jobService.createJob(request));
    }

    @PutMapping("/api/jobs/{id}")
    public ResponseEntity<JobDetailDto> update(@PathVariable String id, @Valid @RequestBody JobRequest request) {
        return ResponseEntity.ok(jobService.updateJob(id, request));
    }

    @PatchMapping("/api/jobs/{id}/status")
    public ResponseEntity<JobDetailDto> updateStatus(
            @PathVariable String id,
            @Valid @RequestBody JobStatusRequest request) {
        return ResponseEntity.ok(jobService.updateStatus(id, request));
    }

    @GetMapping("/api/employer/jobs")
    public ResponseEntity<PageResponse<JobSummaryDto>> listEmployerJobs(
            @RequestParam(required = false) JobStatus status,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(jobService.listEmployerJobs(status, keyword, page, size));
    }

    @GetMapping("/api/employer/dashboard")
    public ResponseEntity<EmployerDashboardDto> getDashboard() {
        return ResponseEntity.ok(jobService.getEmployerDashboard());
    }
}
