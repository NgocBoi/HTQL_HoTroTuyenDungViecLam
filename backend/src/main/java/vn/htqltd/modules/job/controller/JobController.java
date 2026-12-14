package vn.htqltd.modules.job.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.htqltd.common.PageResponse;
import vn.htqltd.common.enums.EmploymentType;
import vn.htqltd.common.enums.Experience;
import vn.htqltd.modules.job.dto.JobDetailDto;
import vn.htqltd.modules.job.dto.JobSummaryDto;
import vn.htqltd.modules.job.service.JobQueryService;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobQueryService jobQueryService;

    @GetMapping
    public ResponseEntity<PageResponse<JobSummaryDto>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String provinceId,
            @RequestParam(required = false) String occupationId,
            @RequestParam(required = false) Long salaryMin,
            @RequestParam(required = false) Long salaryMax,
            @RequestParam(required = false) Experience experience,
            @RequestParam(required = false) EmploymentType employmentType,
            @RequestParam(required = false) String companyId,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(jobQueryService.searchPublic(
                keyword, provinceId, occupationId, salaryMin, salaryMax,
                experience, employmentType, companyId, sort, page, size
        ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobDetailDto> getById(@PathVariable String id) {
        return ResponseEntity.ok(jobQueryService.getById(id));
    }
}
