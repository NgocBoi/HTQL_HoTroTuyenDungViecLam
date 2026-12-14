package vn.htqltd.modules.company.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CompanyRequest {

    @NotBlank(message = "Tên công ty không được để trống")
    @Size(max = 200, message = "Tên công ty tối đa 200 ký tự")
    private String name;

    @Size(max = 5000, message = "Mô tả tối đa 5000 ký tự")
    private String description;

    @NotBlank(message = "Địa chỉ không được để trống")
    @Size(max = 300, message = "Địa chỉ tối đa 300 ký tự")
    private String address;

    @NotBlank(message = "Tỉnh/thành phố không được để trống")
    private String provinceId;

    @Size(max = 20, message = "Số điện thoại tối đa 20 ký tự")
    private String phoneNumber;

    @NotBlank(message = "Email công ty không được để trống")
    @Email(message = "Email công ty không đúng định dạng")
    private String email;

    @Size(max = 300, message = "Website tối đa 300 ký tự")
    private String website;

    @Size(max = 50, message = "Quy mô tối đa 50 ký tự")
    private String size;

    @Size(max = 500)
    private String logoUrl;

    @Size(max = 500)
    private String backgroundImage;
}
