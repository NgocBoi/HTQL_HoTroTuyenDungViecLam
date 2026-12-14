package vn.htqltd.modules.cv.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.htqltd.modules.cv.dto.CvDto;
import vn.htqltd.modules.cv.dto.CvRequest;
import vn.htqltd.modules.cv.service.CvService;

import java.util.List;

@RestController
@RequestMapping("/api/cvs")
@RequiredArgsConstructor
public class CvController {

    private final CvService cvService;

    @GetMapping
    public ResponseEntity<List<CvDto>> list() {
        return ResponseEntity.ok(cvService.listMyCvs());
    }

    @PostMapping
    public ResponseEntity<CvDto> create(@Valid @RequestBody CvRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(cvService.create(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CvDto> getById(@PathVariable String id) {
        return ResponseEntity.ok(cvService.getById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CvDto> update(@PathVariable String id, @Valid @RequestBody CvRequest request) {
        return ResponseEntity.ok(cvService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        cvService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
