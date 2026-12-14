package vn.htqltd.modules.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ApplyRequest {

    @NotBlank(message = "Tin tuyển dụng không được để trống")
    private String jobId;

    @NotBlank(message = "Vui lòng chọn CV")
    private String cvId;

    @Size(max = 2000, message = "Thư giới thiệu tối đa 2000 ký tự")
    private String coverLetter;
}
