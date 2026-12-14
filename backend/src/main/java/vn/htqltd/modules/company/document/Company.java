package vn.htqltd.modules.company.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import vn.htqltd.common.BaseDocument;
import vn.htqltd.common.enums.CompanyStatus;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "companies")
public class Company extends BaseDocument {

    private String name;
    private String searchName;
    private String logoUrl;
    private String backgroundImage;
    private String description;
    private String address;
    private String provinceId;
    private String provinceName;
    private String phoneNumber;
    private String email;
    private String website;
    private String size;

    @Indexed
    @Builder.Default
    private List<String> ownerIds = new ArrayList<>();

    @Indexed
    @Builder.Default
    private CompanyStatus status = CompanyStatus.PENDING;

    @Builder.Default
    private long viewCount = 0;
}
