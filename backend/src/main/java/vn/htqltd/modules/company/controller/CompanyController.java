package vn.htqltd.modules.company.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.htqltd.common.PageResponse;
import vn.htqltd.modules.company.dto.CompanyDto;
import vn.htqltd.modules.company.dto.CompanyRequest;
import vn.htqltd.modules.company.service.CompanyService;
import vn.htqltd.modules.job.dto.JobSummaryDto;
import vn.htqltd.modules.job.service.JobQueryService;

@RestController
@RequiredArgsConstructor
public class CompanyController {

    private final CompanyService companyService;
    private final JobQueryService jobQueryService;

    @GetMapping("/api/companies")
    public ResponseEntity<PageResponse<CompanyDto>> listPublic(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String provinceId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(companyService.listPublic(keyword, provinceId, page, size));
    }

    @GetMapping("/api/companies/{id}")
    public ResponseEntity<CompanyDto> getById(@PathVariable String id) {
        return ResponseEntity.ok(companyService.getById(id));
    }

    @GetMapping("/api/companies/{id}/jobs")
    public ResponseEntity<PageResponse<JobSummaryDto>> getCompanyJobs(
            @PathVariable String id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(jobQueryService.listPublicByCompany(id, page, size));
    }

    @GetMapping("/api/employer/company")
    public ResponseEntity<CompanyDto> getMyCompany() {
        return ResponseEntity.ok(companyService.getMyCompany());
    }

    @PostMapping("/api/employer/company")
    public ResponseEntity<CompanyDto> createMyCompany(@Valid @RequestBody CompanyRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(companyService.createMyCompany(request));
    }

    @PutMapping("/api/employer/company")
    public ResponseEntity<CompanyDto> updateMyCompany(@Valid @RequestBody CompanyRequest request) {
        return ResponseEntity.ok(companyService.updateMyCompany(request));
    }
}
