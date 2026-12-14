package vn.htqltd.modules.application.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import vn.htqltd.common.BaseDocument;
import vn.htqltd.common.enums.ApplicationStatus;
import vn.htqltd.modules.cv.dto.CvDto;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "applications")
@CompoundIndexes({
        @CompoundIndex(name = "uk_application_candidate_job", def = "{'candidateId': 1, 'jobId': 1}", unique = true),
        @CompoundIndex(name = "idx_application_job_status", def = "{'jobId': 1, 'status': 1}"),
        @CompoundIndex(name = "idx_application_company_created", def = "{'companyId': 1, 'createdAt': -1}")
})
public class Application extends BaseDocument {

    @Indexed
    private String candidateId;
    @Indexed
    private String jobId;
    private String companyId;

    private String jobTitle;
    private String companyName;
    private String companyLogoUrl;

    private String candidateName;
    private String candidateEmail;
    private String candidatePhone;

    private String cvId;
    private String cvName;
    private CvDto cvSnapshot;

    private String coverLetter;

    @Builder.Default
    private ApplicationStatus status = ApplicationStatus.PENDING;

    @Builder.Default
    private List<StatusHistoryItem> statusHistory = new ArrayList<>();

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StatusHistoryItem {
        private ApplicationStatus from;
        private ApplicationStatus to;
        private String changedBy;
        private String changedByName;
        private String note;
        private Instant changedAt;
    }
}
