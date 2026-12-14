package vn.htqltd.modules.company.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import vn.htqltd.common.enums.CompanyStatus;
import vn.htqltd.modules.company.document.Company;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompanyDto {
    private String id;
    private String name;
    private String logoUrl;
    private String backgroundImage;
    private String description;
    private String address;
    private String provinceId;
    private String provinceName;
    private String phoneNumber;
    private String email;
    private String website;
    private String size;
    private CompanyStatus status;
    private long openJobCount;
    private boolean followed;
    private Instant createdAt;

    public static CompanyDto from(Company c, long openJobCount, boolean followed) {
        return CompanyDto.builder()
                .id(c.getId())
                .name(c.getName())
                .logoUrl(c.getLogoUrl())
                .backgroundImage(c.getBackgroundImage())
                .description(c.getDescription())
                .address(c.getAddress())
                .provinceId(c.getProvinceId())
                .provinceName(c.getProvinceName())
                .phoneNumber(c.getPhoneNumber())
                .email(c.getEmail())
                .website(c.getWebsite())
                .size(c.getSize())
                .status(c.getStatus())
                .openJobCount(openJobCount)
                .followed(followed)
                .createdAt(c.getCreatedAt())
                .build();
    }
}
