package vn.htqltd.modules.user.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import vn.htqltd.exception.BusinessException;
import vn.htqltd.modules.user.document.User;
import vn.htqltd.modules.user.dto.ChangePasswordRequest;
import vn.htqltd.modules.user.dto.UpdateProfileRequest;
import vn.htqltd.modules.user.dto.UserDto;
import vn.htqltd.modules.user.repository.UserRepository;
import vn.htqltd.security.SecurityUtils;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public User getCurrentUserEntity() {
        String userId = SecurityUtils.requireCurrentUserId();
        return userRepository.findById(userId)
                .filter(u -> !u.isDeleted())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy người dùng"));
    }

    public UserDto getMe() {
        return UserDto.from(getCurrentUserEntity());
    }

    public UserDto updateMe(UpdateProfileRequest request) {
        User user = getCurrentUserEntity();
        user.setFullName(request.getFullName().trim());
        user.setPhoneNumber(trimToNull(request.getPhoneNumber()));
        if (request.getAvatarUrl() != null) {
            user.setAvatarUrl(trimToNull(request.getAvatarUrl()));
        }
        user.setDateOfBirth(request.getDateOfBirth());
        user.setAddress(trimToNull(request.getAddress()));
        user.setSummary(trimToNull(request.getSummary()));
        user = userRepository.save(user);
        return UserDto.from(user);
    }

    public void changePassword(ChangePasswordRequest request) {
        User user = getCurrentUserEntity();
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw BusinessException.badRequest("INVALID_PASSWORD", "Mật khẩu hiện tại không đúng");
        }
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
