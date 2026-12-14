package vn.htqltd.modules.admin.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import vn.htqltd.common.enums.CompanyStatus;
import vn.htqltd.common.enums.UserStatus;

public class AdminStatusRequests {

    @Data
    public static class UserStatusRequest {
        @NotNull(message = "Trạng thái không được để trống")
        private UserStatus status;
    }

    @Data
    public static class CompanyStatusRequest {
        @NotNull(message = "Trạng thái không được để trống")
        private CompanyStatus status;
    }
}
