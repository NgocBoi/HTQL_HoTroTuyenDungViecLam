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
@Document(collection = "saved_jobs")
@CompoundIndex(name = "uk_saved_job_user_job", def = "{'userId': 1, 'jobId': 1}", unique = true)
public class SavedJob {
    @Id
    private String id;
    private String userId;
    private String jobId;
    @CreatedDate
    private Instant createdAt;
}
