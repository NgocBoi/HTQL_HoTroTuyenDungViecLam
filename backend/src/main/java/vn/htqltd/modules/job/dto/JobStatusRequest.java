package vn.htqltd.modules.job.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import vn.htqltd.common.enums.JobStatus;

@Data
public class JobStatusRequest {
    @NotNull(message = "Trạng thái không được để trống")
    private JobStatus status;
    private String reason;
}
