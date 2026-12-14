package vn.htqltd.common.enums;

import java.util.ArrayList;
import java.util.List;

public enum ApplicationStatus {
    PENDING(0, false),
    REVIEWING(1, false),
    SHORTLISTED(2, false),
    INTERVIEW(3, false),
    ACCEPTED(4, true),
    REJECTED(-1, true),
    WITHDRAWN(-1, true);

    private final int stepOrder;
    private final boolean terminal;

    ApplicationStatus(int stepOrder, boolean terminal) {
        this.stepOrder = stepOrder;
        this.terminal = terminal;
    }

    public int getStepOrder() {
        return stepOrder;
    }

    public boolean isTerminal() {
        return terminal;
    }

    public boolean canTransitionTo(ApplicationStatus target) {
        if (target == null || this.terminal || this == target) {
            return false;
        }
        if (target == WITHDRAWN) {
            return false; // WITHDRAWN is only via candidate withdraw endpoint
        }
        if (target == REJECTED) {
            return true;
        }
        return target.stepOrder > this.stepOrder;
    }

    public List<ApplicationStatus> allowedNextStatuses() {
        if (this.terminal) {
            return List.of();
        }
        List<ApplicationStatus> next = new ArrayList<>();
        for (ApplicationStatus candidate : values()) {
            if (canTransitionTo(candidate)) {
                next.add(candidate);
            }
        }
        return next;
    }
}
