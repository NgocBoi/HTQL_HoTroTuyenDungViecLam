package vn.htqltd.modules.saved.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import vn.htqltd.modules.saved.document.SavedJob;

import java.util.List;

public interface SavedJobRepository extends MongoRepository<SavedJob, String> {
    boolean existsByUserIdAndJobId(String userId, String jobId);
    List<SavedJob> findByUserIdAndJobIdIn(String userId, List<String> jobIds);
    Page<SavedJob> findByUserIdOrderByCreatedAtDesc(String userId, Pageable pageable);
    void deleteByUserIdAndJobId(String userId, String jobId);
}
