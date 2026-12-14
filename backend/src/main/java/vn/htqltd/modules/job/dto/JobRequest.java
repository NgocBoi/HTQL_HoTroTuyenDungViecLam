package vn.htqltd.modules.job.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import vn.htqltd.common.enums.EmploymentType;
import vn.htqltd.common.enums.Experience;
import vn.htqltd.common.enums.JobStatus;

import java.time.LocalDate;

@Data
public class JobRequest {

    @NotBlank(message = "Tiêu đề công việc không được để trống")
    @Size(max = 200, message = "Tiêu đề tối đa 200 ký tự")
    private String title;

    @NotBlank(message = "Ngành nghề không được để trống")
    private String occupationId;

    @NotBlank(message = "Tỉnh/thành phố không được để trống")
    private String provinceId;

    @Size(max = 300, message = "Địa chỉ tối đa 300 ký tự")
    private String address;

    @NotBlank(message = "Mô tả công việc không được để trống")
    private String description;

    @NotBlank(message = "Yêu cầu tuyển dụng không được để trống")
    private String requirement;

    @NotBlank(message = "Quyền lợi không được để trống")
    private String benefit;

    @Size(max = 200, message = "Thời gian làm việc tối đa 200 ký tự")
    private String workingTime;

    @Min(value = 0, message = "Mức lương tối thiểu không hợp lệ")
    private Long salaryMin;

    @Min(value = 0, message = "Mức lương tối đa không hợp lệ")
    private Long salaryMax;

    private boolean salaryNegotiable;

    @NotNull(message = "Hình thức làm việc không được để trống")
    private EmploymentType employmentType;

    @NotNull(message = "Kinh nghiệm không được để trống")
    private Experience experience;

    @Min(value = 1, message = "Số lượng cần tuyển phải từ 1 trở lên")
    private int hiringQuota = 1;

    @NotNull(message = "Hạn ứng tuyển không được để trống")
    private LocalDate expiryDate;

    private JobStatus status;
}
