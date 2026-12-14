package vn.htqltd.modules.company.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import vn.htqltd.common.PageResponse;
import vn.htqltd.common.TextNormalizer;
import vn.htqltd.common.enums.CompanyStatus;
import vn.htqltd.common.enums.JobStatus;
import vn.htqltd.common.enums.Role;
import vn.htqltd.exception.BusinessException;
import vn.htqltd.modules.catalog.document.Province;
import vn.htqltd.modules.catalog.repository.ProvinceRepository;
import vn.htqltd.modules.company.document.Company;
import vn.htqltd.modules.company.dto.CompanyDto;
import vn.htqltd.modules.company.dto.CompanyRequest;
import vn.htqltd.modules.company.repository.CompanyRepository;
import vn.htqltd.modules.job.document.JobPosting;
import vn.htqltd.modules.job.repository.JobPostingRepository;
import vn.htqltd.modules.saved.document.FollowedCompany;
import vn.htqltd.modules.saved.repository.FollowedCompanyRepository;
import vn.htqltd.security.SecurityUtils;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final CompanyAccessService companyAccessService;
    private final ProvinceRepository provinceRepository;
    private final JobPostingRepository jobPostingRepository;
    private final FollowedCompanyRepository followedCompanyRepository;
    private final MongoTemplate mongoTemplate;

    public PageResponse<CompanyDto> listPublic(String keyword, String provinceId, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(50, Math.max(1, size));

        Criteria criteria = Criteria.where("deleted").is(false)
                .and("status").is(CompanyStatus.ACTIVE);

        if (provinceId != null && !provinceId.isBlank()) {
            criteria = criteria.and("provinceId").is(provinceId.trim());
        }
        String norm = TextNormalizer.normalize(keyword);
        if (!norm.isEmpty()) {
            criteria = criteria.and("searchName").regex(Pattern.quote(norm));
        }

        Query countQuery = new Query(criteria);
        long total = mongoTemplate.count(countQuery, Company.class);

        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));
        Query query = new Query(criteria).with(pageable);
        List<Company> companies = mongoTemplate.find(query, Company.class);

        Set<String> followedIds = getFollowedIdsForCurrentCandidate(
                companies.stream().map(Company::getId).toList());

        LocalDate today = LocalDate.now();
        List<CompanyDto> dtos = companies.stream()
                .map(c -> CompanyDto.from(
                        c,
                        jobPostingRepository.countByCompanyIdAndStatusAndExpiryDateGreaterThanEqualAndDeletedFalse(
                                c.getId(), JobStatus.OPEN, today),
                        followedIds.contains(c.getId())))
                .toList();

        return PageResponse.of(dtos, safePage, safeSize, total);
    }

    public CompanyDto getById(String id) {
        Company company = companyRepository.findById(id)
                .filter(c -> !c.isDeleted())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy công ty"));

        boolean isAdmin = SecurityUtils.hasRole(Role.ADMIN);
        List<String> ownerIds = company.getOwnerIds();
        boolean isOwner = SecurityUtils.getCurrentUserId()
                .map(uid -> ownerIds != null && ownerIds.contains(uid))
                .orElse(false);

        if (company.getStatus() != CompanyStatus.ACTIVE && !isAdmin && !isOwner) {
            throw BusinessException.notFound("Không tìm thấy công ty");
        }

        if (company.getStatus() == CompanyStatus.ACTIVE && !isAdmin && !isOwner) {
            company.setViewCount(company.getViewCount() + 1);
            company = companyRepository.save(company);
        }

        boolean followed = isFollowedByCurrentCandidate(company.getId());
        long openJobs = jobPostingRepository.countByCompanyIdAndStatusAndExpiryDateGreaterThanEqualAndDeletedFalse(
                company.getId(), JobStatus.OPEN, LocalDate.now());
        return CompanyDto.from(company, openJobs, followed);
    }

    public CompanyDto getMyCompany() {
        String userId = SecurityUtils.requireCurrentUserId();
        Company company = companyAccessService.getEmployerCompany(userId);
        long openJobs = jobPostingRepository.countByCompanyIdAndStatusAndExpiryDateGreaterThanEqualAndDeletedFalse(
                company.getId(), JobStatus.OPEN, LocalDate.now());
        return CompanyDto.from(company, openJobs, false);
    }

    public CompanyDto createMyCompany(CompanyRequest request) {
        String userId = SecurityUtils.requireCurrentUserId();
        if (companyRepository.existsByOwnerIdsContainingAndDeletedFalse(userId)) {
            throw BusinessException.conflict("COMPANY_EXISTS", "Tài khoản của bạn đã có hồ sơ công ty");
        }

        Province province = provinceRepository.findById(request.getProvinceId())
                .orElseThrow(() -> BusinessException.badRequest("BAD_REQUEST", "Tỉnh/thành phố không hợp lệ"));

        Company company = Company.builder()
                .name(request.getName().trim())
                .searchName(TextNormalizer.normalize(request.getName()))
                .description(trimToNull(request.getDescription()))
                .address(request.getAddress().trim())
                .provinceId(province.getId())
                .provinceName(province.getName())
                .phoneNumber(trimToNull(request.getPhoneNumber()))
                .email(request.getEmail().trim())
                .website(trimToNull(request.getWebsite()))
                .size(trimToNull(request.getSize()))
                .logoUrl(trimToNull(request.getLogoUrl()))
                .backgroundImage(trimToNull(request.getBackgroundImage()))
                .ownerIds(List.of(userId))
                .status(CompanyStatus.PENDING)
                .build();

        company = companyRepository.save(company);
        return CompanyDto.from(company, 0, false);
    }

    public CompanyDto updateMyCompany(CompanyRequest request) {
        String userId = SecurityUtils.requireCurrentUserId();
        Company company = companyAccessService.getEmployerCompany(userId);

        Province province = provinceRepository.findById(request.getProvinceId())
                .orElseThrow(() -> BusinessException.badRequest("BAD_REQUEST", "Tỉnh/thành phố không hợp lệ"));

        String newName = request.getName().trim();
        String newLogo = trimToNull(request.getLogoUrl());

        company.setName(newName);
        company.setSearchName(TextNormalizer.normalize(newName));
        company.setDescription(trimToNull(request.getDescription()));
        company.setAddress(request.getAddress().trim());
        company.setProvinceId(province.getId());
        company.setProvinceName(province.getName());
        company.setPhoneNumber(trimToNull(request.getPhoneNumber()));
        company.setEmail(request.getEmail().trim());
        company.setWebsite(trimToNull(request.getWebsite()));
        company.setSize(trimToNull(request.getSize()));
        company.setLogoUrl(newLogo);
        company.setBackgroundImage(trimToNull(request.getBackgroundImage()));

        company = companyRepository.save(company);

        List<JobPosting> jobs = jobPostingRepository.findByCompanyIdAndDeletedFalse(company.getId());
        if (!jobs.isEmpty()) {
            for (JobPosting job : jobs) {
                job.setCompanyName(newName);
                job.setCompanyLogoUrl(newLogo);
                job.setSearchText(TextNormalizer.normalize(
                        job.getTitle() + " " + newName + " " + job.getOccupationName()));
            }
            jobPostingRepository.saveAll(jobs);
        }

        long openJobs = jobPostingRepository.countByCompanyIdAndStatusAndExpiryDateGreaterThanEqualAndDeletedFalse(
                company.getId(), JobStatus.OPEN, LocalDate.now());
        return CompanyDto.from(company, openJobs, false);
    }

    private Set<String> getFollowedIdsForCurrentCandidate(List<String> companyIds) {
        if (companyIds.isEmpty() || !SecurityUtils.hasRole(Role.CANDIDATE)) {
            return Set.of();
        }
        String userId = SecurityUtils.requireCurrentUserId();
        return followedCompanyRepository.findByUserIdAndCompanyIdIn(userId, companyIds)
                .stream()
                .map(FollowedCompany::getCompanyId)
                .collect(Collectors.toSet());
    }

    private boolean isFollowedByCurrentCandidate(String companyId) {
        if (!SecurityUtils.hasRole(Role.CANDIDATE)) {
            return false;
        }
        String userId = SecurityUtils.requireCurrentUserId();
        return followedCompanyRepository.existsByUserIdAndCompanyId(userId, companyId);
    }

    private String trimToNull(String val) {
        if (val == null) return null;
        String t = val.trim();
        return t.isEmpty() ? null : t;
    }
}
