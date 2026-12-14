package vn.htqltd.modules.application.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import vn.htqltd.common.enums.ApplicationStatus;
import vn.htqltd.modules.application.document.Application;

import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends MongoRepository<Application, String> {
    boolean existsByCandidateIdAndJobIdAndDeletedFalse(String candidateId, String jobId);
    Optional<Application> findByIdAndDeletedFalse(String id);
    List<Application> findByCandidateIdAndJobIdInAndDeletedFalse(String candidateId, List<String> jobIds);
    Page<Application> findByCandidateIdAndDeletedFalseOrderByCreatedAtDesc(String candidateId, Pageable pageable);
    Page<Application> findByCandidateIdAndStatusAndDeletedFalseOrderByCreatedAtDesc(
            String candidateId, ApplicationStatus status, Pageable pageable);
    long countByCompanyIdAndDeletedFalse(String companyId);
    long countByCompanyIdAndStatusAndDeletedFalse(String companyId, ApplicationStatus status);
    long countByDeletedFalse();
    long countByStatusAndDeletedFalse(ApplicationStatus status);
}
