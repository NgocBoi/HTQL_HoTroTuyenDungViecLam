package vn.htqltd.modules.cv.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import vn.htqltd.modules.cv.document.Cv;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CvDto {
    private String id;
    private String name;
    private String fullName;
    private String email;
    private String phone;
    private String address;
    private String desiredPosition;
    private String occupationId;
    private String occupationName;
    private String careerObjective;
    private List<Cv.EducationItem> educations;
    private List<Cv.ExperienceItem> experiences;
    private List<String> skills;
    private List<String> certificates;
    private Instant createdAt;
    private Instant updatedAt;

    public static CvDto from(Cv cv) {
        return CvDto.builder()
                .id(cv.getId())
                .name(cv.getName())
                .fullName(cv.getFullName())
                .email(cv.getEmail())
                .phone(cv.getPhone())
                .address(cv.getAddress())
                .desiredPosition(cv.getDesiredPosition())
                .occupationId(cv.getOccupationId())
                .occupationName(cv.getOccupationName())
                .careerObjective(cv.getCareerObjective())
                .educations(cv.getEducations())
                .experiences(cv.getExperiences())
                .skills(cv.getSkills())
                .certificates(cv.getCertificates())
                .createdAt(cv.getCreatedAt())
                .updatedAt(cv.getUpdatedAt())
                .build();
    }
}
