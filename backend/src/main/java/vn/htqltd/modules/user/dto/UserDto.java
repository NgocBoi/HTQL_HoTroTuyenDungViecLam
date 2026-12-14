package vn.htqltd.modules.user.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import vn.htqltd.common.enums.Role;
import vn.htqltd.common.enums.UserStatus;
import vn.htqltd.modules.user.document.User;

import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
    private String id;
    private String email;
    private String fullName;
    private String phoneNumber;
    private String avatarUrl;
    private Role role;
    private UserStatus status;
    private LocalDate dateOfBirth;
    private String address;
    private String summary;
    private Instant createdAt;

    public static UserDto from(User user) {
        return UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phoneNumber(user.getPhoneNumber())
                .avatarUrl(user.getAvatarUrl())
                .role(user.getRole())
                .status(user.getStatus())
                .dateOfBirth(user.getDateOfBirth())
                .address(user.getAddress())
                .summary(user.getSummary())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
