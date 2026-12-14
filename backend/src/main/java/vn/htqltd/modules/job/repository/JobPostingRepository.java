package vn.htqltd.modules.job.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import vn.htqltd.common.enums.JobStatus;
import vn.htqltd.modules.job.document.JobPosting;

import java.time.LocalDate;
import java.util.List;

public interface JobPostingRepository extends MongoRepository<JobPosting, String> {
    long countByCompanyIdAndStatusAndExpiryDateGreaterThanEqualAndDeletedFalse(
            String companyId, JobStatus status, LocalDate today);
    long countByCompanyIdAndDeletedFalse(String companyId);
    List<JobPosting> findByCompanyIdAndDeletedFalse(String companyId);
    List<JobPosting> findByStatusAndExpiryDateBeforeAndDeletedFalse(JobStatus status, LocalDate today);
    long countByDeletedFalse();
    long countByStatusAndExpiryDateGreaterThanEqualAndCompanyActiveTrueAndDeletedFalse(
            JobStatus status, LocalDate today);
}
