package vn.htqltd.modules.catalog.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.htqltd.modules.catalog.dto.CatalogItemDto;
import vn.htqltd.modules.catalog.repository.OccupationRepository;
import vn.htqltd.modules.catalog.repository.ProvinceRepository;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CatalogController {

    private final OccupationRepository occupationRepository;
    private final ProvinceRepository provinceRepository;

    @GetMapping("/occupations")
    public ResponseEntity<List<CatalogItemDto>> getOccupations() {
        List<CatalogItemDto> list = occupationRepository.findByActiveTrueOrderByNameAsc()
                .stream().map(CatalogItemDto::from).toList();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/provinces")
    public ResponseEntity<List<CatalogItemDto>> getProvinces() {
        List<CatalogItemDto> list = provinceRepository.findByActiveTrueOrderByNameAsc()
                .stream().map(CatalogItemDto::from).toList();
        return ResponseEntity.ok(list);
    }
}
