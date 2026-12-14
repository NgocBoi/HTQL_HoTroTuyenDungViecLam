package vn.htqltd.modules.catalog.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "occupations")
public class Occupation {
    @Id
    private String id;
    private String name;
    @Indexed(unique = true)
    private String code;
    @Builder.Default
    private boolean active = true;
}
