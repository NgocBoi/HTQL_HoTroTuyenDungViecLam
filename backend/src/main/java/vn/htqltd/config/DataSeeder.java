package vn.htqltd.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import vn.htqltd.common.TextNormalizer;
import vn.htqltd.common.enums.ApplicationStatus;
import vn.htqltd.common.enums.CompanyStatus;
import vn.htqltd.common.enums.EmploymentType;
import vn.htqltd.common.enums.Experience;
import vn.htqltd.common.enums.JobStatus;
import vn.htqltd.common.enums.NotificationType;
import vn.htqltd.common.enums.Role;
import vn.htqltd.common.enums.UserStatus;
import vn.htqltd.modules.application.document.Application;
import vn.htqltd.modules.application.repository.ApplicationRepository;
import vn.htqltd.modules.catalog.document.Occupation;
import vn.htqltd.modules.catalog.document.Province;
import vn.htqltd.modules.catalog.repository.OccupationRepository;
import vn.htqltd.modules.catalog.repository.ProvinceRepository;
import vn.htqltd.modules.company.document.Company;
import vn.htqltd.modules.company.repository.CompanyRepository;
import vn.htqltd.modules.cv.document.Cv;
import vn.htqltd.modules.cv.dto.CvDto;
import vn.htqltd.modules.cv.repository.CvRepository;
import vn.htqltd.modules.job.document.JobPosting;
import vn.htqltd.modules.job.repository.JobPostingRepository;
import vn.htqltd.modules.notification.document.Notification;
import vn.htqltd.modules.notification.repository.NotificationRepository;
import vn.htqltd.modules.saved.document.FollowedCompany;
import vn.htqltd.modules.saved.document.SavedJob;
import vn.htqltd.modules.saved.repository.FollowedCompanyRepository;
import vn.htqltd.modules.saved.repository.SavedJobRepository;
import vn.htqltd.modules.user.document.User;
import vn.htqltd.modules.user.repository.UserRepository;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final ProvinceRepository provinceRepository;
    private final OccupationRepository occupationRepository;
    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final JobPostingRepository jobPostingRepository;
    private final CvRepository cvRepository;
    private final ApplicationRepository applicationRepository;
    private final SavedJobRepository savedJobRepository;
    private final FollowedCompanyRepository followedCompanyRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    @Override
    public void run(String... args) {
        if (!seedEnabled) {
            return;
        }
        seed();
    }

    public void seed() {
        List<Province> provinces = seedProvinces();
        List<Occupation> occupations = seedOccupations();

        if (userRepository.count() > 0) {
            return;
        }

        User admin = userRepository.save(User.builder()
                .email("admin@htqltd.vn")
                .passwordHash(passwordEncoder.encode("Admin@123"))
                .fullName("Quản trị viên Hệ thống")
                .phoneNumber("0901000001")
                .role(Role.ADMIN)
                .status(UserStatus.ACTIVE)
                .build());

        String employerPwd = passwordEncoder.encode("Employer@123");
        List<User> employers = new ArrayList<>();
        String[] employerNames = {
                "Nguyễn Minh Quân", "Trần Thu Hà", "Lê Hoàng Nam", "Phạm Gia Huy", "Võ Thị Lan"
        };
        for (int i = 0; i < 5; i++) {
            employers.add(userRepository.save(User.builder()
                    .email("employer" + (i + 1) + "@htqltd.vn")
                    .passwordHash(employerPwd)
                    .fullName(employerNames[i])
                    .phoneNumber("090200000" + (i + 1))
                    .role(Role.EMPLOYER)
                    .status(UserStatus.ACTIVE)
                    .build()));
        }

        String candidatePwd = passwordEncoder.encode("Candidate@123");
        List<User> candidates = new ArrayList<>();
        String[] candidateNames = {"Nguyễn Văn An", "Trần Thị Bình", "Lê Quốc Bảo"};
        for (int i = 0; i < 3; i++) {
            candidates.add(userRepository.save(User.builder()
                    .email("candidate" + (i + 1) + "@htqltd.vn")
                    .passwordHash(candidatePwd)
                    .fullName(candidateNames[i])
                    .phoneNumber("090300000" + (i + 1))
                    .address(i == 0 ? "Quận Cầu Giấy, Hà Nội" : "Quận 1, TP. Hồ Chí Minh")
                    .summary("Ứng viên tích cực tìm kiếm cơ hội phát triển sự nghiệp bền vững.")
                    .role(Role.CANDIDATE)
                    .status(UserStatus.ACTIVE)
                    .build()));
        }

        Province haNoi = findProvinceByCode(provinces, "HN");
        Province hcm = findProvinceByCode(provinces, "HCM");
        Province daNang = findProvinceByCode(provinces, "DN");
        Province haiPhong = findProvinceByCode(provinces, "HP");
        Province binhDuong = findProvinceByCode(provinces, "BD");

        List<Company> companies = List.of(
                companyRepository.save(buildCompany(
                        "Công ty Cổ phần Công nghệ Việt Tech",
                        "Doanh nghiệp phát triển nền tảng phần mềm doanh nghiệp và giải pháp chuyển đổi số.",
                        "Tầng 12, Tòa nhà Keangnam, Phạm Hùng, Nam Từ Liêm, Hà Nội",
                        haNoi, "0243123456", "hr@viettech.vn", "https://viettech.vn", "100-499",
                        employers.get(0).getId(), CompanyStatus.ACTIVE)),
                companyRepository.save(buildCompany(
                        "Tập đoàn Thương mại Điện tử NovaMart",
                        "Hệ sinh thái bán lẻ đa kênh và nền tảng thương mại điện tử hàng đầu.",
                        "72 Lê Thánh Tôn, Quận 1, TP. Hồ Chí Minh",
                        hcm, "0283888999", "tuyendung@novamart.vn", "https://novamart.vn", "500+",
                        employers.get(1).getId(), CompanyStatus.ACTIVE)),
                companyRepository.save(buildCompany(
                        "Công ty TNHH Giải pháp Tài chính FinSmart",
                        "Cung cấp dịch vụ fintech, thanh toán số và phân tích dữ liệu tài chính.",
                        "255 Bạch Đằng, Hải Châu, Đà Nẵng",
                        daNang, "0236777888", "careers@finsmart.vn", "https://finsmart.vn", "50-99",
                        employers.get(2).getId(), CompanyStatus.ACTIVE)),
                companyRepository.save(buildCompany(
                        "Công ty Cổ phần Logistics Biển Đông",
                        "Vận tải đa phương thức, kho bãi thông minh và chuỗi cung ứng quốc tế.",
                        "18 Lê Hồng Phong, Ngô Quyền, Hải Phòng",
                        haiPhong, "0225666777", "jobs@biendonglogistics.vn", "https://biendonglogistics.vn", "100-499",
                        employers.get(3).getId(), CompanyStatus.ACTIVE)),
                companyRepository.save(buildCompany(
                        "Công ty TNHH Sản xuất Xanh GreenPack",
                        "Sản xuất bao bì thân thiện môi trường xuất khẩu sang châu Âu.",
                        "KCN VSIP II, Thủ Dầu Một, Bình Dương",
                        binhDuong, "0274555666", "hr@greenpack.vn", "https://greenpack.vn", "50-99",
                        employers.get(4).getId(), CompanyStatus.PENDING))
        );

        List<Company> activeCompanies = companies.subList(0, 4);
        String[] jobTitles = {
                "Lập trình viên Java Spring Boot",
                "Kỹ sư Frontend ReactJS",
                "Chuyên viên Kiểm thử Phần mềm (QA/QC)",
                "Kỹ sư DevOps / Cloud AWS",
                "Chuyên viên Phân tích Nghiệp vụ (BA)",
                "Chuyên viên Digital Marketing",
                "Nhân viên Kinh doanh B2B",
                "Kế toán Tổng hợp",
                "Chuyên viên Nhân sự (HRBP)",
                "Nhà thiết kế UI/UX",
                "Chuyên viên Phân tích Dữ liệu (Data Analyst)",
                "Trưởng nhóm Phát triển Sản phẩm (PO)",
                "Kỹ sư Tự động hóa Kho vận",
                "Chuyên viên Chăm sóc Khách hàng",
                "Thực tập sinh Lập trình Backend"
        };

        Province[] jobProvinces = {haNoi, hcm, daNang, haiPhong, binhDuong};
        EmploymentType[] empTypes = EmploymentType.values();
        Experience[] experiences = Experience.values();
        LocalDate today = LocalDate.now();

        List<JobPosting> seededJobs = new ArrayList<>();
        for (int i = 0; i < 60; i++) {
            Company company = activeCompanies.get(i / 15);
            int idxInCompany = i % 15;
            String title = jobTitles[idxInCompany] + (i >= 15 ? " (Cơ sở " + ((i / 15) + 1) + ")" : "");
            Occupation occ = occupations.get(i % occupations.size());
            Province prov = jobProvinces[(i + (i / 15)) % jobProvinces.length];

            boolean negotiable = (i % 7 == 0);
            Long salaryMin = negotiable ? null : (10L + (i % 8) * 3L) * 1_000_000L;
            Long salaryMax = negotiable ? null : salaryMin + (5L + (i % 4) * 5L) * 1_000_000L;

            JobStatus status = JobStatus.OPEN;
            LocalDate expiryDate = today.plusDays(15 + (i % 75));
            String hiddenReason = null;
            if (i == 11) {
                status = JobStatus.DRAFT;
            } else if (i == 12) {
                status = JobStatus.HIDDEN;
                hiddenReason = "Tạm ẩn để cập nhật ngân sách tuyển dụng";
            } else if (i == 13) {
                status = JobStatus.CLOSED;
            } else if (i == 14) {
                status = JobStatus.EXPIRED;
                expiryDate = today.minusDays(5);
            }

            JobPosting job = jobPostingRepository.save(JobPosting.builder()
                    .companyId(company.getId())
                    .companyName(company.getName())
                    .companyLogoUrl(company.getLogoUrl())
                    .companyActive(true)
                    .createdBy(company.getOwnerIds().get(0))
                    .occupationId(occ.getId())
                    .occupationName(occ.getName())
                    .provinceId(prov.getId())
                    .provinceName(prov.getName())
                    .address(company.getAddress())
                    .title(title)
                    .searchText(TextNormalizer.normalize(title + " " + company.getName() + " " + occ.getName()))
                    .salaryMin(salaryMin)
                    .salaryMax(salaryMax)
                    .salaryNegotiable(negotiable)
                    .description("Tham gia xây dựng, vận hành và tối ưu hóa quy trình chuyên môn cho vị trí " + title
                            + ". Phối hợp chặt chẽ cùng đội ngũ liên phòng ban để đảm bảo tiến độ và chất lượng.")
                    .requirement("Tốt nghiệp chuyên ngành liên quan hoặc có kinh nghiệm thực tế tương đương. "
                            + "Kỹ năng giao tiếp tốt, tư duy giải quyết vấn đề chủ động và tinh thần trách nhiệm cao.")
                    .benefit("Thu nhập cạnh tranh, thưởng hiệu quả công việc, BHXH đầy đủ theo luật định, "
                            + "du lịch công ty hằng năm và lộ trình thăng tiến rõ ràng.")
                    .workingTime("Thứ 2 - Thứ 6 (08:30 - 17:30)")
                    .employmentType(idxInCompany == 14 ? EmploymentType.INTERNSHIP : empTypes[i % empTypes.length])
                    .experience(idxInCompany == 14 ? Experience.NONE : experiences[i % experiences.length])
                    .hiringQuota(1 + (i % 4))
                    .expiryDate(expiryDate)
                    .status(status)
                    .hiddenReason(hiddenReason)
                    .viewCount(10L + i * 3L)
                    .applicationCount(0)
                    .build());
            seededJobs.add(job);
        }

        User candidate1 = candidates.get(0);
        Occupation itOcc = occupations.get(0);

        Cv cv1 = cvRepository.save(Cv.builder()
                .userId(candidate1.getId())
                .name("CV Java Backend Developer")
                .fullName(candidate1.getFullName())
                .email(candidate1.getEmail())
                .phone(candidate1.getPhoneNumber())
                .address(candidate1.getAddress())
                .desiredPosition("Java Backend Developer")
                .occupationId(itOcc.getId())
                .occupationName(itOcc.getName())
                .careerObjective("Phát triển hệ thống Backend hiệu năng cao với Spring Boot và MongoDB.")
                .educations(List.of(Cv.EducationItem.builder()
                        .school("Đại học Bách khoa Hà Nội")
                        .major("Công nghệ thông tin")
                        .from("2018")
                        .to("2022")
                        .description("Tốt nghiệp loại Giỏi, GPA 3.5/4.0.")
                        .build()))
                .experiences(List.of(Cv.ExperienceItem.builder()
                        .company("Công ty Phần mềm ABC")
                        .position("Java Developer")
                        .from("2022")
                        .to("Hiện tại")
                        .description("Phát triển REST API, tối ưu truy vấn MongoDB và triển khai Docker.")
                        .build()))
                .skills(List.of("Java 17", "Spring Boot", "MongoDB", "Docker", "REST API"))
                .certificates(List.of("IELTS 7.0", "Oracle Certified Associate Java"))
                .build());

        cvRepository.save(Cv.builder()
                .userId(candidate1.getId())
                .name("CV Fullstack React & Spring")
                .fullName(candidate1.getFullName())
                .email(candidate1.getEmail())
                .phone(candidate1.getPhoneNumber())
                .address(candidate1.getAddress())
                .desiredPosition("Fullstack Developer")
                .occupationId(itOcc.getId())
                .occupationName(itOcc.getName())
                .careerObjective("Xây dựng sản phẩm web trọn vẹn từ giao diện React đến API backend.")
                .educations(List.of(Cv.EducationItem.builder()
                        .school("Đại học Bách khoa Hà Nội")
                        .major("Kỹ thuật Phần mềm")
                        .from("2018")
                        .to("2022")
                        .build()))
                .skills(List.of("React", "Tailwind CSS", "Java", "Spring Boot"))
                .build());

        List<JobPosting> openSeededJobs = seededJobs.stream()
                .filter(JobPosting::isPubliclyVisible)
                .toList();

        ApplicationStatus[] seedAppStatuses = {
                ApplicationStatus.PENDING,
                ApplicationStatus.REVIEWING,
                ApplicationStatus.INTERVIEW,
                ApplicationStatus.REJECTED
        };

        for (int i = 0; i < 4 && i < openSeededJobs.size(); i++) {
            JobPosting job = openSeededJobs.get(i);
            ApplicationStatus targetStatus = seedAppStatuses[i];
            List<Application.StatusHistoryItem> history = new ArrayList<>();
            history.add(Application.StatusHistoryItem.builder()
                    .from(null)
                    .to(ApplicationStatus.PENDING)
                    .changedBy(candidate1.getId())
                    .changedByName(candidate1.getFullName())
                    .note("Ứng viên nộp hồ sơ")
                    .changedAt(Instant.now().minusSeconds(86400L * (4 - i)))
                    .build());
            if (targetStatus != ApplicationStatus.PENDING) {
                history.add(Application.StatusHistoryItem.builder()
                        .from(ApplicationStatus.PENDING)
                        .to(targetStatus)
                        .changedBy(job.getCreatedBy())
                        .changedByName("Nhà tuyển dụng")
                        .note(targetStatus == ApplicationStatus.INTERVIEW
                                ? "Mời phỏng vấn online lúc 14:00 thứ Sáu"
                                : "Đã xem xét hồ sơ")
                        .changedAt(Instant.now().minusSeconds(3600L * (4 - i)))
                        .build());
            }

            applicationRepository.save(Application.builder()
                    .candidateId(candidate1.getId())
                    .jobId(job.getId())
                    .companyId(job.getCompanyId())
                    .jobTitle(job.getTitle())
                    .companyName(job.getCompanyName())
                    .companyLogoUrl(job.getCompanyLogoUrl())
                    .candidateName(candidate1.getFullName())
                    .candidateEmail(candidate1.getEmail())
                    .candidatePhone(candidate1.getPhoneNumber())
                    .cvId(cv1.getId())
                    .cvName(cv1.getName())
                    .cvSnapshot(CvDto.from(cv1))
                    .coverLetter("Tôi rất quan tâm đến vị trí " + job.getTitle() + " và mong muốn được đóng góp cho quý công ty.")
                    .status(targetStatus)
                    .statusHistory(history)
                    .build());

            job.setApplicationCount(job.getApplicationCount() + 1);
            jobPostingRepository.save(job);
        }

        for (int i = 4; i < 7 && i < openSeededJobs.size(); i++) {
            savedJobRepository.save(SavedJob.builder()
                    .userId(candidate1.getId())
                    .jobId(openSeededJobs.get(i).getId())
                    .build());
        }

        for (int i = 0; i < 2; i++) {
            followedCompanyRepository.save(FollowedCompany.builder()
                    .userId(candidate1.getId())
                    .companyId(activeCompanies.get(i).getId())
                    .build());
        }

        notificationRepository.save(Notification.builder()
                .userId(candidate1.getId())
                .type(NotificationType.APPLICATION_STATUS)
                .title("Cập nhật trạng thái hồ sơ")
                .content("Hồ sơ ứng tuyển vị trí " + openSeededJobs.get(2).getTitle()
                        + " đã chuyển sang trạng thái: Mời phỏng vấn.")
                .link("/candidate/applications")
                .read(false)
                .build());

        notificationRepository.save(Notification.builder()
                .userId(employers.get(0).getId())
                .type(NotificationType.NEW_APPLICATION)
                .title("Hồ sơ ứng tuyển mới")
                .content(candidate1.getFullName() + " đã ứng tuyển vào vị trí " + openSeededJobs.get(0).getTitle())
                .link("/employer/jobs/" + openSeededJobs.get(0).getId() + "/applications")
                .read(false)
                .build());

        notificationRepository.save(Notification.builder()
                .userId(admin.getId())
                .type(NotificationType.SYSTEM)
                .title("Hệ thống sẵn sàng")
                .content("Có 1 hồ sơ công ty đang chờ duyệt (GreenPack).")
                .link("/admin/companies")
                .read(false)
                .build());

        log.info("Seeded {} provinces, {} occupations, 9 users, 5 companies, {} jobs",
                provinces.size(), occupations.size(), seededJobs.size());
    }

    private Company buildCompany(
            String name, String description, String address, Province province,
            String phone, String email, String website, String size,
            String ownerId, CompanyStatus status) {
        return Company.builder()
                .name(name)
                .searchName(TextNormalizer.normalize(name))
                .description(description)
                .address(address)
                .provinceId(province.getId())
                .provinceName(province.getName())
                .phoneNumber(phone)
                .email(email)
                .website(website)
                .size(size)
                .ownerIds(List.of(ownerId))
                .status(status)
                .build();
    }

    private Province findProvinceByCode(List<Province> provinces, String code) {
        return provinces.stream()
                .filter(p -> code.equals(p.getCode()))
                .findFirst()
                .orElse(provinces.get(0));
    }

    private List<Province> seedProvinces() {
        if (provinceRepository.count() > 0) {
            return provinceRepository.findByActiveTrueOrderByNameAsc();
        }
        String[][] raw = {
                {"HN", "Hà Nội"}, {"HCM", "TP. Hồ Chí Minh"}, {"DN", "Đà Nẵng"}, {"HP", "Hải Phòng"},
                {"CT", "Cần Thơ"}, {"AG", "An Giang"}, {"BRVT", "Bà Rịa - Vũng Tàu"}, {"BG", "Bắc Giang"},
                {"BK", "Bắc Kạn"}, {"BL", "Bạc Liêu"}, {"BN", "Bắc Ninh"}, {"BT", "Bến Tre"},
                {"BDI", "Bình Định"}, {"BD", "Bình Dương"}, {"BP", "Bình Phước"}, {"BTH", "Bình Thuận"},
                {"CM", "Cà Mau"}, {"CB", "Cao Bằng"}, {"DL", "Đắk Lắk"}, {"DNO", "Đắk Nông"},
                {"DB", "Điện Biên"}, {"DNA", "Đồng Nai"}, {"DT", "Đồng Tháp"}, {"GL", "Gia Lai"},
                {"HG", "Hà Giang"}, {"HNA", "Hà Nam"}, {"HT", "Hà Tĩnh"}, {"HD", "Hải Dương"},
                {"HGI", "Hậu Giang"}, {"HB", "Hòa Bình"}, {"HY", "Hưng Yên"}, {"KH", "Khánh Hòa"},
                {"KG", "Kiên Giang"}, {"KT", "Kon Tum"}, {"LC", "Lai Châu"}, {"LD", "Lâm Đồng"},
                {"LS", "Lạng Sơn"}, {"LCA", "Lào Cai"}, {"LA", "Long An"}, {"ND", "Nam Định"},
                {"NA", "Nghệ An"}, {"NB", "Ninh Bình"}, {"NT", "Ninh Thuận"}, {"PT", "Phú Thọ"},
                {"PY", "Phú Yên"}, {"QB", "Quảng Bình"}, {"QNA", "Quảng Nam"}, {"QNG", "Quảng Ngãi"},
                {"QN", "Quảng Ninh"}, {"QT", "Quảng Trị"}, {"ST", "Sóc Trăng"}, {"SL", "Sơn La"},
                {"TN", "Tây Ninh"}, {"TB", "Thái Bình"}, {"TNG", "Thái Nguyên"}, {"TH", "Thanh Hóa"},
                {"TTH", "Thừa Thiên Huế"}, {"TG", "Tiền Giang"}, {"TV", "Trà Vinh"}, {"TQ", "Tuyên Quang"},
                {"VL", "Vĩnh Long"}, {"VP", "Vĩnh Phúc"}, {"YB", "Yên Bái"}
        };
        List<Province> list = new ArrayList<>();
        for (String[] item : raw) {
            list.add(Province.builder().code(item[0]).name(item[1]).active(true).build());
        }
        return provinceRepository.saveAll(list);
    }

    private List<Occupation> seedOccupations() {
        if (occupationRepository.count() > 0) {
            return occupationRepository.findByActiveTrueOrderByNameAsc();
        }
        String[][] raw = {
                {"IT", "Công nghệ thông tin"}, {"MKT", "Marketing / Truyền thông"},
                {"SALES", "Kinh doanh / Bán hàng"}, {"ACC", "Kế toán / Kiểm toán"},
                {"FIN", "Tài chính / Ngân hàng"}, {"HR", "Nhân sự / Hành chính"},
                {"DESIGN", "Thiết kế / Sáng tạo"}, {"LOG", "Logistics / Xuất nhập khẩu"},
                {"CS", "Chăm sóc khách hàng"}, {"ENG", "Kỹ thuật / Cơ khí"},
                {"CONST", "Xây dựng / Kiến trúc"}, {"EDU", "Giáo dục / Đào tạo"},
                {"MED", "Y tế / Dược phẩm"}, {"HOSP", "Du lịch / Nhà hàng / Khách sạn"},
                {"LAW", "Pháp lý / Tuân thủ"}, {"PROD", "Sản xuất / Vận hành"},
                {"DATA", "Khoa học dữ liệu / AI"}, {"QA", "Quản lý chất lượng"},
                {"RE", "Bất động sản"}, {"ECOM", "Thương mại điện tử"}
        };
        List<Occupation> list = new ArrayList<>();
        for (String[] item : raw) {
            list.add(Occupation.builder().code(item[0]).name(item[1]).active(true).build());
        }
        return occupationRepository.saveAll(list);
    }
}
