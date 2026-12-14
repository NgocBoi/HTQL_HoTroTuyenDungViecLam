package vn.htqltd.common.enums;

import java.util.Set;

public enum JobStatus {
    DRAFT,
    OPEN,
    HIDDEN,
    CLOSED,
    EXPIRED;

    public boolean canEmployerTransitionTo(JobStatus target) {
        if (target == null || this == target) {
            return false;
        }
        return switch (this) {
            case DRAFT -> Set.of(OPEN, CLOSED).contains(target);
            case OPEN -> Set.of(HIDDEN, CLOSED).contains(target);
            case HIDDEN -> Set.of(OPEN, CLOSED).contains(target);
            case EXPIRED -> target == CLOSED;
            case CLOSED -> false;
        };
    }

    public boolean canAdminTransitionTo(JobStatus target) {
        if (target == null || this == CLOSED || this == target) {
            return false;
        }
        return target == HIDDEN || target == OPEN;
    }
}
