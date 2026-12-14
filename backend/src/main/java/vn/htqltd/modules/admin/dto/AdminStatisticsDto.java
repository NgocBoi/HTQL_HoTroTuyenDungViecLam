package vn.htqltd.modules.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminStatisticsDto {
    private long totalUsers;
    private long candidates;
    private long employers;
    private long admins;
    private long totalCompanies;
    private long pendingCompanies;
    private long activeCompanies;
    private long totalJobs;
    private long openJobs;
    private long totalApplications;
    private Map<String, Long> applicationsByStatus;
}
