package vn.htqltd.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import vn.htqltd.common.enums.Role;
import vn.htqltd.exception.BusinessException;

import java.util.Optional;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static Optional<UserPrincipal> getCurrentPrincipal() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && auth.getPrincipal() instanceof UserPrincipal principal) {
            return Optional.of(principal);
        }
        return Optional.empty();
    }

    public static UserPrincipal requireCurrentPrincipal() {
        return getCurrentPrincipal()
                .orElseThrow(() -> BusinessException.unauthorized("UNAUTHORIZED", "Vui lòng đăng nhập để tiếp tục"));
    }

    public static String requireCurrentUserId() {
        return requireCurrentPrincipal().getId();
    }

    public static Optional<String> getCurrentUserId() {
        return getCurrentPrincipal().map(UserPrincipal::getId);
    }

    public static boolean hasRole(Role role) {
        return getCurrentPrincipal().map(p -> p.getRole() == role).orElse(false);
    }
}
