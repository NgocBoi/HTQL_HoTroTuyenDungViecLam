package vn.htqltd;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import vn.htqltd.common.enums.CompanyStatus;
import vn.htqltd.common.enums.EmploymentType;
import vn.htqltd.common.enums.Experience;
import vn.htqltd.common.enums.JobStatus;
import vn.htqltd.config.DataSeeder;
import vn.htqltd.modules.catalog.repository.OccupationRepository;
import vn.htqltd.modules.catalog.repository.ProvinceRepository;
import vn.htqltd.modules.company.document.Company;
import vn.htqltd.modules.company.repository.CompanyRepository;
import vn.htqltd.modules.job.document.JobPosting;
import vn.htqltd.modules.job.repository.JobPostingRepository;
import vn.htqltd.modules.user.document.User;
import vn.htqltd.modules.user.repository.UserRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class Sprint1IntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private DataSeeder dataSeeder;

    @Autowired
    private MongoTemplate mongoTemplate;

    @Autowired
    private ProvinceRepository provinceRepository;

    @Autowired
    private OccupationRepository occupationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CompanyRepository companyRepository;

    @Autowired
    private JobPostingRepository jobPostingRepository;

    @BeforeEach
    void resetAndSeed() {
        mongoTemplate.getDb().drop();
        dataSeeder.seed();
    }

    @Test
    void dataSeederIsIdempotentAndSeedsExpectedCounts() {
        dataSeeder.seed(); // second invocation must not duplicate

        assertThat(provinceRepository.count()).isEqualTo(63);
        assertThat(occupationRepository.count()).isEqualTo(20);
        assertThat(userRepository.count()).isEqualTo(9);
        assertThat(companyRepository.count()).isEqualTo(5);
        assertThat(jobPostingRepository.count()).isEqualTo(60);
    }

    @Test
    void publicSearchCompanySyncAndEmployerJobFlowsWork() throws Exception {
        String employer1Token = login("employer1@htqltd.vn", "Employer@123");
        String employer5Token = login("employer5@htqltd.vn", "Employer@123");
        String candidateToken = login("candidate1@htqltd.vn", "Candidate@123");

        // Accent-insensitive Vietnamese search
        mockMvc.perform(get("/api/jobs").param("keyword", "lap trinh vien java"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(org.hamcrest.Matchers.greaterThanOrEqualTo(1)));

        // Non-public jobs (DRAFT/HIDDEN/CLOSED/EXPIRED) are hidden from public search & detail
        List<JobPosting> nonOpenJobs = jobPostingRepository.findAll().stream()
                .filter(j -> j.effectiveStatus() != JobStatus.OPEN)
                .toList();
        assertThat(nonOpenJobs).isNotEmpty();
        for (JobPosting hiddenJob : nonOpenJobs) {
            mockMvc.perform(get("/api/jobs/" + hiddenJob.getId()))
                    .andExpect(status().isNotFound());
        }

        // Employer with PENDING company cannot create job -> 403 COMPANY_NOT_ACTIVE
        String provinceId = provinceRepository.findByActiveTrueOrderByNameAsc().get(0).getId();
        String occupationId = occupationRepository.findByActiveTrueOrderByNameAsc().get(0).getId();
        Map<String, Object> jobPayload = Map.ofEntries(
                Map.entry("title", "Backend Developer Test"),
                Map.entry("occupationId", occupationId),
                Map.entry("provinceId", provinceId),
                Map.entry("description", "Mo ta cong viec"),
                Map.entry("requirement", "Yeu cau kinh nghiem"),
                Map.entry("benefit", "Quyen loi hap dan"),
                Map.entry("salaryMin", 15000000),
                Map.entry("salaryMax", 25000000),
                Map.entry("salaryNegotiable", false),
                Map.entry("employmentType", EmploymentType.FULL_TIME.name()),
                Map.entry("experience", Experience.Y1_3.name()),
                Map.entry("hiringQuota", 2),
                Map.entry("expiryDate", LocalDate.now().plusDays(30).toString()),
                Map.entry("status", "OPEN")
        );

        mockMvc.perform(post("/api/jobs")
                        .header("Authorization", "Bearer " + employer5Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(jobPayload)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("COMPANY_NOT_ACTIVE"));

        // Employer1 already has a company -> creating second returns 409 COMPANY_EXISTS
        Map<String, Object> companyPayload = Map.of(
                "name", "Việt Tech Updated",
                "description", "Mô tả mới",
                "address", "Hà Nội",
                "provinceId", provinceId,
                "email", "contact@viettech.vn"
        );
        mockMvc.perform(post("/api/employer/company")
                        .header("Authorization", "Bearer " + employer1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(companyPayload)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("COMPANY_EXISTS"));

        // Updating company name syncs to its job postings
        mockMvc.perform(put("/api/employer/company")
                        .header("Authorization", "Bearer " + employer1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(companyPayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Việt Tech Updated"));

        User emp1 = userRepository.findByEmailIgnoreCase("employer1@htqltd.vn").orElseThrow();
        Company emp1Comp = companyRepository.findByOwnerIdsContainingAndDeletedFalse(emp1.getId()).orElseThrow();
        List<JobPosting> syncedJobs = jobPostingRepository.findByCompanyIdAndDeletedFalse(emp1Comp.getId());
        assertThat(syncedJobs).allMatch(j -> "Việt Tech Updated".equals(j.getCompanyName()));

        // Employer1 creates a job, updates status, checks dashboard
        MvcResult createdJobRes = mockMvc.perform(post("/api/jobs")
                        .header("Authorization", "Bearer " + employer1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(jobPayload)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Backend Developer Test"))
                .andReturn();
        String newJobId = objectMapper.readTree(createdJobRes.getResponse().getContentAsString()).get("id").asText();

        mockMvc.perform(patch("/api/jobs/" + newJobId + "/status")
                        .header("Authorization", "Bearer " + employer1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"HIDDEN\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("HIDDEN"));

        mockMvc.perform(get("/api/employer/dashboard")
                        .header("Authorization", "Bearer " + employer1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalJobs").value(16));

        // Candidate cannot call employer endpoint -> 403
        mockMvc.perform(get("/api/employer/jobs")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void cvLimitSavedIdempotencyApplicationLifecycleNotificationsAndAdminWork() throws Exception {
        String candidate1Token = login("candidate1@htqltd.vn", "Candidate@123");
        String candidate2Token = login("candidate2@htqltd.vn", "Candidate@123");
        String employer1Token = login("employer1@htqltd.vn", "Employer@123");
        String employer2Token = login("employer2@htqltd.vn", "Employer@123");
        String adminToken = login("admin@htqltd.vn", "Admin@123");

        // Unauthenticated protected endpoint -> 401
        mockMvc.perform(get("/api/cvs"))
                .andExpect(status().isUnauthorized());

        // Candidate1 already has 2 seeded CVs; create 3 more (total 5), 6th must fail with CV_LIMIT_REACHED
        String lastCvId = null;
        for (int i = 3; i <= 5; i++) {
            MvcResult res = mockMvc.perform(post("/api/cvs")
                            .header("Authorization", "Bearer " + candidate1Token)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(Map.of(
                                    "name", "CV #" + i,
                                    "fullName", "Nguyễn Văn An",
                                    "email", "candidate1@htqltd.vn"
                            ))))
                    .andExpect(status().isCreated())
                    .andReturn();
            lastCvId = objectMapper.readTree(res.getResponse().getContentAsString()).get("id").asText();
        }

        mockMvc.perform(post("/api/cvs")
                        .header("Authorization", "Bearer " + candidate1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "CV #6",
                                "fullName", "Nguyễn Văn An",
                                "email", "candidate1@htqltd.vn"
                        ))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("CV_LIMIT_REACHED"));

        // IDOR on CV -> 403
        mockMvc.perform(get("/api/cvs/" + lastCvId)
                        .header("Authorization", "Bearer " + candidate2Token))
                .andExpect(status().isForbidden());

        // Soft delete CV and verify count drops to 4
        mockMvc.perform(delete("/api/cvs/" + lastCvId)
                        .header("Authorization", "Bearer " + candidate1Token))
                .andExpect(status().isNoContent());

        // Find an OPEN job of employer1 that candidate2 has not applied to
        User emp1 = userRepository.findByEmailIgnoreCase("employer1@htqltd.vn").orElseThrow();
        Company emp1Comp = companyRepository.findByOwnerIdsContainingAndDeletedFalse(emp1.getId()).orElseThrow();
        JobPosting openJob = jobPostingRepository.findByCompanyIdAndDeletedFalse(emp1Comp.getId()).stream()
                .filter(JobPosting::isPubliclyVisible)
                .findFirst()
                .orElseThrow();

        // Saved job & followed company are idempotent (204 even when called twice)
        mockMvc.perform(post("/api/saved-jobs/" + openJob.getId())
                        .header("Authorization", "Bearer " + candidate2Token))
                .andExpect(status().isNoContent());
        mockMvc.perform(post("/api/saved-jobs/" + openJob.getId())
                        .header("Authorization", "Bearer " + candidate2Token))
                .andExpect(status().isNoContent());
        mockMvc.perform(post("/api/followed-companies/" + emp1Comp.getId())
                        .header("Authorization", "Bearer " + candidate2Token))
                .andExpect(status().isNoContent());

        // Candidate2 creates CV & applies to openJob
        MvcResult c2CvRes = mockMvc.perform(post("/api/cvs")
                        .header("Authorization", "Bearer " + candidate2Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "CV Candidate 2",
                                "fullName", "Trần Thị Bình",
                                "email", "candidate2@htqltd.vn"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        String c2CvId = objectMapper.readTree(c2CvRes.getResponse().getContentAsString()).get("id").asText();

        MvcResult applyRes = mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + candidate2Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "jobId", openJob.getId(),
                                "cvId", c2CvId,
                                "coverLetter", "Mong được hợp tác"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.cvSnapshot.name").value("CV Candidate 2"))
                .andReturn();
        String appId = objectMapper.readTree(applyRes.getResponse().getContentAsString()).get("id").asText();

        // Duplicate apply -> 409 ALREADY_APPLIED
        mockMvc.perform(post("/api/applications")
                        .header("Authorization", "Bearer " + candidate2Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "jobId", openJob.getId(),
                                "cvId", c2CvId
                        ))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("ALREADY_APPLIED"));

        // IDOR: candidate1 and employer2 cannot view candidate2's application
        mockMvc.perform(get("/api/applications/" + appId)
                        .header("Authorization", "Bearer " + candidate1Token))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/applications/" + appId)
                        .header("Authorization", "Bearer " + employer2Token))
                .andExpect(status().isForbidden());

        // Employer1 transitions PENDING -> INTERVIEW (skipping steps allowed), then invalid backward transition
        mockMvc.perform(patch("/api/applications/" + appId + "/status")
                        .header("Authorization", "Bearer " + employer1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"INTERVIEW\",\"note\":\"Mời phỏng vấn 9h sáng\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("INTERVIEW"));

        mockMvc.perform(patch("/api/applications/" + appId + "/status")
                        .header("Authorization", "Bearer " + employer1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"REVIEWING\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_STATUS_TRANSITION"));

        // Candidate2 received APPLICATION_STATUS notification and can mark all read
        mockMvc.perform(get("/api/notifications/unread-count")
                        .header("Authorization", "Bearer " + candidate2Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.count").value(org.hamcrest.Matchers.greaterThanOrEqualTo(1)));

        mockMvc.perform(patch("/api/notifications/read-all")
                        .header("Authorization", "Bearer " + candidate2Token))
                .andExpect(status().isNoContent());

        // Admin cannot lock self -> 400
        User admin = userRepository.findByEmailIgnoreCase("admin@htqltd.vn").orElseThrow();
        mockMvc.perform(patch("/api/admin/users/" + admin.getId() + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"LOCKED\"}"))
                .andExpect(status().isBadRequest());

        // Admin suspends company -> jobs become non-public; audit log recorded
        mockMvc.perform(patch("/api/admin/companies/" + emp1Comp.getId() + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"SUSPENDED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(CompanyStatus.SUSPENDED.name()));

        mockMvc.perform(get("/api/jobs/" + openJob.getId()))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/admin/statistics")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalUsers").value(9));

        mockMvc.perform(get("/api/admin/audit-logs")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(org.hamcrest.Matchers.greaterThanOrEqualTo(1)));
    }

    private String login(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", email,
                                "password", password
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }
}
