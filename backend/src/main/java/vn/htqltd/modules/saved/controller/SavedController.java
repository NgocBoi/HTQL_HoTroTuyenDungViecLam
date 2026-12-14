package vn.htqltd.modules.saved.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.htqltd.common.PageResponse;
import vn.htqltd.modules.company.dto.CompanyDto;
import vn.htqltd.modules.job.dto.JobSummaryDto;
import vn.htqltd.modules.saved.service.SavedService;

@RestController
@RequiredArgsConstructor
public class SavedController {

    private final SavedService savedService;

    @GetMapping("/api/saved-jobs")
    public ResponseEntity<PageResponse<JobSummaryDto>> getSavedJobs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(savedService.getSavedJobs(page, size));
    }

    @PostMapping("/api/saved-jobs/{jobId}")
    public ResponseEntity<Void> saveJob(@PathVariable String jobId) {
        savedService.saveJob(jobId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/api/saved-jobs/{jobId}")
    public ResponseEntity<Void> unsaveJob(@PathVariable String jobId) {
        savedService.unsaveJob(jobId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/followed-companies")
    public ResponseEntity<PageResponse<CompanyDto>> getFollowedCompanies(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(savedService.getFollowedCompanies(page, size));
    }

    @PostMapping("/api/followed-companies/{companyId}")
    public ResponseEntity<Void> followCompany(@PathVariable String companyId) {
        savedService.followCompany(companyId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/api/followed-companies/{companyId}")
    public ResponseEntity<Void> unfollowCompany(@PathVariable String companyId) {
        savedService.unfollowCompany(companyId);
        return ResponseEntity.noContent().build();
    }
}
