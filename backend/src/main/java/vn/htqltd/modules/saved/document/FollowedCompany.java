package vn.htqltd.modules.saved.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "followed_companies")
@CompoundIndex(name = "uk_followed_company_user_comp", def = "{'userId': 1, 'companyId': 1}", unique = true)
public class FollowedCompany {
    @Id
    private String id;
    private String userId;
    private String companyId;
    @CreatedDate
    private Instant createdAt;
}
