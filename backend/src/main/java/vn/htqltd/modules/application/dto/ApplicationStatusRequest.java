package vn.htqltd.modules.application.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import vn.htqltd.common.enums.ApplicationStatus;

@Data
public class ApplicationStatusRequest {

    @NotNull(message = "Trạng thái không được để trống")
    private ApplicationStatus status;

    @Size(max = 1000, message = "Ghi chú tối đa 1000 ký tự")
    private String note;
}
