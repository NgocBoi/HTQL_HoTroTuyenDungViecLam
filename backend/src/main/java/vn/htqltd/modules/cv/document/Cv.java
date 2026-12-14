package vn.htqltd.modules.cv.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import vn.htqltd.common.BaseDocument;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "cvs")
public class Cv extends BaseDocument {

    @Indexed
    private String userId;

    private String name;
    private String fullName;
    private String email;
    private String phone;
    private String address;
    private String desiredPosition;
    private String occupationId;
    private String occupationName;
    private String careerObjective;

    @Builder.Default
    private List<EducationItem> educations = new ArrayList<>();

    @Builder.Default
    private List<ExperienceItem> experiences = new ArrayList<>();

    @Builder.Default
    private List<String> skills = new ArrayList<>();

    @Builder.Default
    private List<String> certificates = new ArrayList<>();

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EducationItem {
        private String school;
        private String major;
        private String from;
        private String to;
        private String description;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ExperienceItem {
        private String company;
        private String position;
        private String from;
        private String to;
        private String description;
    }
}
