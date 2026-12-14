package vn.htqltd.modules.job.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import vn.htqltd.common.BaseDocument;
import vn.htqltd.common.enums.EmploymentType;
import vn.htqltd.common.enums.Experience;
import vn.htqltd.common.enums.JobStatus;

import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "job_postings")
@CompoundIndexes({
        @CompoundIndex(name = "idx_job_public_query",
                def = "{'status': 1, 'expiryDate': 1, 'companyActive': 1, 'deleted': 1}")
})
public class JobPosting extends BaseDocument {

    @Indexed
    private String companyId;
    private String companyName;
    private String companyLogoUrl;
    @Builder.Default
    private boolean companyActive = false;

    private String createdBy;

    @Indexed
    private String occupationId;
    private String occupationName;

    @Indexed
    private String provinceId;
    private String provinceName;

    private String address;
    private String title;
    private String searchText;

    private Long salaryMin;
    @Indexed
    private Long salaryMax;
    @Builder.Default
    private boolean salaryNegotiable = false;

    private String description;
    private String requirement;
    private String benefit;
    private String workingTime;

    private EmploymentType employmentType;
    private Experience experience;
    private int hiringQuota;
    private LocalDate expiryDate;

    @Builder.Default
    private JobStatus status = JobStatus.OPEN;

    private String hiddenReason;

    @Builder.Default
    private long viewCount = 0;

    @Builder.Default
    private long applicationCount = 0;

    public JobStatus effectiveStatus() {
        if (status == JobStatus.OPEN && expiryDate != null && expiryDate.isBefore(LocalDate.now())) {
            return JobStatus.EXPIRED;
        }
        return status;
    }

    public boolean isPubliclyVisible() {
        return !isDeleted()
                && companyActive
                && effectiveStatus() == JobStatus.OPEN;
    }
}
