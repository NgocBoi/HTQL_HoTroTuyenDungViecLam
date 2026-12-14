package vn.htqltd.modules.catalog.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import vn.htqltd.modules.catalog.document.Occupation;

import java.util.List;

public interface OccupationRepository extends MongoRepository<Occupation, String> {
    List<Occupation> findByActiveTrueOrderByNameAsc();
}
