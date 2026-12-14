package vn.htqltd.modules.auth.service;

import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import vn.htqltd.common.enums.Role;
import vn.htqltd.common.enums.UserStatus;
import vn.htqltd.exception.BusinessException;
import vn.htqltd.modules.auth.dto.AuthResponse;
import vn.htqltd.modules.auth.dto.LoginRequest;
import vn.htqltd.modules.auth.dto.RegisterRequest;
import vn.htqltd.modules.user.document.User;
import vn.htqltd.modules.user.dto.UserDto;
import vn.htqltd.modules.user.repository.UserRepository;
import vn.htqltd.security.JwtService;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthResponse register(RegisterRequest request) {
        if (request.getRole() == Role.ADMIN) {
            throw BusinessException.forbidden("FORBIDDEN", "Không được phép tự đăng ký tài khoản quản trị viên");
        }

        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw BusinessException.conflict("EMAIL_EXISTS", "Email đã được sử dụng");
        }

        User user = User.builder()
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .role(request.getRole())
                .status(UserStatus.ACTIVE)
                .build();

        try {
            user = userRepository.save(user);
        } catch (DuplicateKeyException ex) {
            throw BusinessException.conflict("EMAIL_EXISTS", "Email đã được sử dụng");
        }

        String token = jwtService.generateToken(user.getId(), user.getRole(), user.getEmail());
        return AuthResponse.builder()
                .token(token)
                .user(UserDto.from(user))
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .filter(u -> !u.isDeleted())
                .orElseThrow(() -> new BusinessException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS",
                        "Email hoặc mật khẩu không đúng"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS",
                    "Email hoặc mật khẩu không đúng");
        }

        if (user.getStatus() == UserStatus.LOCKED) {
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "ACCOUNT_LOCKED",
                    "Tài khoản của bạn đã bị khóa");
        }

        String token = jwtService.generateToken(user.getId(), user.getRole(), user.getEmail());
        return AuthResponse.builder()
                .token(token)
                .user(UserDto.from(user))
                .build();
    }
}
