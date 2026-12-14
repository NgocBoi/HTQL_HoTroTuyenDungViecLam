package vn.htqltd.modules.job.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import vn.htqltd.common.enums.JobStatus;
import vn.htqltd.modules.job.document.JobPosting;
import vn.htqltd.modules.job.repository.JobPostingRepository;

import java.time.LocalDate;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class JobExpiryScheduler {

    private final JobPostingRepository jobPostingRepository;

    @Scheduled(cron = "0 5 0 * * *")
    public void expirePastDueJobs() {
        List<JobPosting> expired = jobPostingRepository
                .findByStatusAndExpiryDateBeforeAndDeletedFalse(JobStatus.OPEN, LocalDate.now());
        if (!expired.isEmpty()) {
            expired.forEach(job -> job.setStatus(JobStatus.EXPIRED));
            jobPostingRepository.saveAll(expired);
            log.info("Marked {} expired job postings as EXPIRED", expired.size());
        }
    }
}
