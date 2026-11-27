package com.studentseva.reports.dto;

import com.studentseva.reports.ListingReport;
import jakarta.validation.constraints.NotNull;

/**
 * Admin request payload to resolve, dismiss, or reopen a listing report,
 * optionally suspending the reported business listing with an explanation.
 */
public record ResolveReportRequest(
        @NotNull(message = "Resolution status is required")
        ListingReport.Status status,

        boolean suspendBusiness,

        String reason
) {
}
