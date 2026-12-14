package vn.htqltd.modules.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

@Data
public class UpdateProfileRequest {

    @NotBlank(message = "Họ tên không được để trống")
    @Size(max = 100, message = "Họ tên tối đa 100 ký tự")
    private String fullName;

    @Size(max = 20, message = "Số điện thoại tối đa 20 ký tự")
    private String phoneNumber;

    @Size(max = 500, message = "Đường dẫn ảnh đại diện tối đa 500 ký tự")
    private String avatarUrl;

    private LocalDate dateOfBirth;

    @Size(max = 300, message = "Địa chỉ tối đa 300 ký tự")
    private String address;

    @Size(max = 2000, message = "Giới thiệu tối đa 2000 ký tự")
    private String summary;
}
