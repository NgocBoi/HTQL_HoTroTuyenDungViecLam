package vn.htqltd.modules.cv.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class CvRequest {

    @NotBlank(message = "Tên CV không được để trống")
    @Size(max = 120, message = "Tên CV tối đa 120 ký tự")
    private String name;

    @NotBlank(message = "Họ tên không được để trống")
    @Size(max = 100, message = "Họ tên tối đa 100 ký tự")
    private String fullName;

    @NotBlank(message = "Email không được để trống")
    @Email(message = "Email không đúng định dạng")
    private String email;

    @Size(max = 20)
    private String phone;

    @Size(max = 300)
    private String address;

    @Size(max = 150)
    private String desiredPosition;

    private String occupationId;

    @Size(max = 2000)
    private String careerObjective;

    @Valid
    private List<EducationDto> educations = new ArrayList<>();

    @Valid
    private List<ExperienceDto> experiences = new ArrayList<>();

    private List<String> skills = new ArrayList<>();
    private List<String> certificates = new ArrayList<>();

    @Data
    public static class EducationDto {
        @NotBlank(message = "Tên trường không được để trống")
        private String school;
        private String major;
        private String from;
        private String to;
        private String description;
    }

    @Data
    public static class ExperienceDto {
        @NotBlank(message = "Tên công ty không được để trống")
        private String company;
        private String position;
        private String from;
        private String to;
        private String description;
    }
}
