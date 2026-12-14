package vn.htqltd.modules.cv.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import vn.htqltd.exception.BusinessException;
import vn.htqltd.modules.catalog.document.Occupation;
import vn.htqltd.modules.catalog.repository.OccupationRepository;
import vn.htqltd.modules.cv.document.Cv;
import vn.htqltd.modules.cv.dto.CvDto;
import vn.htqltd.modules.cv.dto.CvRequest;
import vn.htqltd.modules.cv.repository.CvRepository;
import vn.htqltd.security.SecurityUtils;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CvService {

    public static final int MAX_CVS = 5;

    private final CvRepository cvRepository;
    private final OccupationRepository occupationRepository;

    public List<CvDto> listMyCvs() {
        String userId = SecurityUtils.requireCurrentUserId();
        return cvRepository.findByUserIdAndDeletedFalseOrderByUpdatedAtDesc(userId)
                .stream()
                .map(CvDto::from)
                .toList();
    }

    public CvDto getById(String id) {
        String userId = SecurityUtils.requireCurrentUserId();
        Cv cv = findOwnedCv(id, userId);
        return CvDto.from(cv);
    }

    public CvDto create(CvRequest request) {
        String userId = SecurityUtils.requireCurrentUserId();
        long count = cvRepository.countByUserIdAndDeletedFalse(userId);
        if (count >= MAX_CVS) {
            throw BusinessException.badRequest(
                    "CV_LIMIT_REACHED",
                    "Bạn chỉ được tạo tối đa " + MAX_CVS + " CV"
            );
        }

        Occupation occupation = resolveOccupation(request.getOccupationId());
        Cv cv = Cv.builder()
                .userId(userId)
                .name(request.getName().trim())
                .fullName(request.getFullName().trim())
                .email(request.getEmail().trim())
                .phone(trimToNull(request.getPhone()))
                .address(trimToNull(request.getAddress()))
                .desiredPosition(trimToNull(request.getDesiredPosition()))
                .occupationId(occupation != null ? occupation.getId() : null)
                .occupationName(occupation != null ? occupation.getName() : null)
                .careerObjective(trimToNull(request.getCareerObjective()))
                .educations(mapEducations(request.getEducations()))
                .experiences(mapExperiences(request.getExperiences()))
                .skills(cleanStrings(request.getSkills()))
                .certificates(cleanStrings(request.getCertificates()))
                .build();

        return CvDto.from(cvRepository.save(cv));
    }

    public CvDto update(String id, CvRequest request) {
        String userId = SecurityUtils.requireCurrentUserId();
        Cv cv = findOwnedCv(id, userId);
        Occupation occupation = resolveOccupation(request.getOccupationId());

        cv.setName(request.getName().trim());
        cv.setFullName(request.getFullName().trim());
        cv.setEmail(request.getEmail().trim());
        cv.setPhone(trimToNull(request.getPhone()));
        cv.setAddress(trimToNull(request.getAddress()));
        cv.setDesiredPosition(trimToNull(request.getDesiredPosition()));
        cv.setOccupationId(occupation != null ? occupation.getId() : null);
        cv.setOccupationName(occupation != null ? occupation.getName() : null);
        cv.setCareerObjective(trimToNull(request.getCareerObjective()));
        cv.setEducations(mapEducations(request.getEducations()));
        cv.setExperiences(mapExperiences(request.getExperiences()));
        cv.setSkills(cleanStrings(request.getSkills()));
        cv.setCertificates(cleanStrings(request.getCertificates()));

        return CvDto.from(cvRepository.save(cv));
    }

    public void delete(String id) {
        String userId = SecurityUtils.requireCurrentUserId();
        Cv cv = findOwnedCv(id, userId);
        cv.markDeleted();
        cvRepository.save(cv);
    }

    private Cv findOwnedCv(String id, String userId) {
        Cv cv = cvRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy CV"));
        if (!cv.getUserId().equals(userId)) {
            throw BusinessException.forbidden("FORBIDDEN", "Bạn không có quyền truy cập CV này");
        }
        return cv;
    }

    private Occupation resolveOccupation(String occupationId) {
        if (occupationId == null || occupationId.isBlank()) {
            return null;
        }
        return occupationRepository.findById(occupationId.trim())
                .orElseThrow(() -> BusinessException.badRequest("BAD_REQUEST", "Ngành nghề không hợp lệ"));
    }

    private List<Cv.EducationItem> mapEducations(List<CvRequest.EducationDto> items) {
        if (items == null) {
            return new ArrayList<>();
        }
        return items.stream()
                .map(e -> Cv.EducationItem.builder()
                        .school(e.getSchool().trim())
                        .major(trimToNull(e.getMajor()))
                        .from(trimToNull(e.getFrom()))
                        .to(trimToNull(e.getTo()))
                        .description(trimToNull(e.getDescription()))
                        .build())
                .collect(ArrayList::new, ArrayList::add, ArrayList::addAll);
    }

    private List<Cv.ExperienceItem> mapExperiences(List<CvRequest.ExperienceDto> items) {
        if (items == null) {
            return new ArrayList<>();
        }
        return items.stream()
                .map(e -> Cv.ExperienceItem.builder()
                        .company(e.getCompany().trim())
                        .position(trimToNull(e.getPosition()))
                        .from(trimToNull(e.getFrom()))
                        .to(trimToNull(e.getTo()))
                        .description(trimToNull(e.getDescription()))
                        .build())
                .collect(ArrayList::new, ArrayList::add, ArrayList::addAll);
    }

    private List<String> cleanStrings(List<String> list) {
        if (list == null) {
            return new ArrayList<>();
        }
        return list.stream()
                .filter(s -> s != null && !s.isBlank())
                .map(String::trim)
                .collect(ArrayList::new, ArrayList::add, ArrayList::addAll);
    }

    private String trimToNull(String val) {
        if (val == null) {
            return null;
        }
        String trimmed = val.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
