package vn.htqltd.modules.cv.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import vn.htqltd.modules.cv.document.Cv;

import java.util.List;
import java.util.Optional;

public interface CvRepository extends MongoRepository<Cv, String> {
    List<Cv> findByUserIdAndDeletedFalseOrderByUpdatedAtDesc(String userId);
    Optional<Cv> findByIdAndDeletedFalse(String id);
    long countByUserIdAndDeletedFalse(String userId);
}
