package vn.htqltd.modules.catalog.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import vn.htqltd.modules.catalog.document.Province;

import java.util.List;

public interface ProvinceRepository extends MongoRepository<Province, String> {
    List<Province> findByActiveTrueOrderByNameAsc();
}
