package vn.htqltd.modules.job.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployerDashboardDto {
    private long openJobs;
    private long totalJobs;
    private long totalApplications;
    private long pendingApplications;
}
