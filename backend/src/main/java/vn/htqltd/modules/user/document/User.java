package vn.htqltd.modules.user.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import vn.htqltd.common.BaseDocument;
import vn.htqltd.common.enums.Role;
import vn.htqltd.common.enums.UserStatus;

import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "users")
public class User extends BaseDocument {

    @Indexed(unique = true)
    private String email;

    private String passwordHash;

    private String fullName;

    private String phoneNumber;

    private String avatarUrl;

    private Role role;

    @Builder.Default
    private UserStatus status = UserStatus.ACTIVE;

    private LocalDate dateOfBirth;

    private String address;

    private String summary;
}
