package vn.htqltd.modules.catalog.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import vn.htqltd.modules.catalog.document.Occupation;
import vn.htqltd.modules.catalog.document.Province;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CatalogItemDto {
    private String id;
    private String name;
    private String code;

    public static CatalogItemDto from(Occupation o) {
        return new CatalogItemDto(o.getId(), o.getName(), o.getCode());
    }

    public static CatalogItemDto from(Province p) {
        return new CatalogItemDto(p.getId(), p.getName(), p.getCode());
    }
}
