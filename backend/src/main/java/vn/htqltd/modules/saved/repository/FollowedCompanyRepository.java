package vn.htqltd.modules.saved.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import vn.htqltd.modules.saved.document.FollowedCompany;

import java.util.List;

public interface FollowedCompanyRepository extends MongoRepository<FollowedCompany, String> {
    boolean existsByUserIdAndCompanyId(String userId, String companyId);
    List<FollowedCompany> findByUserIdAndCompanyIdIn(String userId, List<String> companyIds);
    List<FollowedCompany> findByCompanyId(String companyId);
    Page<FollowedCompany> findByUserIdOrderByCreatedAtDesc(String userId, Pageable pageable);
    void deleteByUserIdAndCompanyId(String userId, String companyId);
}
