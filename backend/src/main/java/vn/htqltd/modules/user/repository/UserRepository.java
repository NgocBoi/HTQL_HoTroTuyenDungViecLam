package vn.htqltd.modules.user.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import vn.htqltd.common.enums.Role;
import vn.htqltd.modules.user.document.User;

import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    long countByRole(Role role);
}
