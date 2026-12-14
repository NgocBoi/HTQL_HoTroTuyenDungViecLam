package vn.htqltd.modules.company.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import vn.htqltd.common.enums.CompanyStatus;
import vn.htqltd.modules.company.document.Company;

import java.util.Optional;

public interface CompanyRepository extends MongoRepository<Company, String> {
    Optional<Company> findByOwnerIdsContainingAndDeletedFalse(String ownerId);
    boolean existsByOwnerIdsContainingAndDeletedFalse(String ownerId);
    long countByDeletedFalse();
    long countByStatusAndDeletedFalse(CompanyStatus status);
}
