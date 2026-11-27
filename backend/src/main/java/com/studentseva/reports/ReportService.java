package com.studentseva.reports;

import com.studentseva.admin.ModerationAuditLogService;
import com.studentseva.businesses.Business;
import com.studentseva.businesses.BusinessRepository;
import com.studentseva.businesses.BusinessService;
import com.studentseva.businesses.dto.BusinessResponse;
import com.studentseva.common.exceptions.NotFoundException;
import com.studentseva.reports.dto.CreateReportRequest;
import com.studentseva.reports.dto.ListingReportResponse;
import com.studentseva.reports.dto.ResolveReportRequest;
import com.studentseva.users.User;
import com.studentseva.users.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Service managing community listing reports and admin moderation decisions.
 */
@Service
public class ReportService {

    private final ListingReportRepository reportRepository;
    private final BusinessRepository businessRepository;
    private final BusinessService businessService;
    private final UserRepository userRepository;
    private final ModerationAuditLogService auditLogService;

    public ReportService(
            ListingReportRepository reportRepository,
            BusinessRepository businessRepository,
            BusinessService businessService,
            UserRepository userRepository,
            ModerationAuditLogService auditLogService
    ) {
        this.reportRepository = reportRepository;
        this.businessRepository = businessRepository;
        this.businessService = businessService;
        this.userRepository = userRepository;
        this.auditLogService = auditLogService;
    }

    /**
     * Submits a moderation report against a business listing on behalf of the authenticated user.
     */
    @Transactional
    public ListingReportResponse submitReport(UUID businessId, CreateReportRequest request, String reporterEmail) {
        User reporter = userRepository.findByEmail(reporterEmail)
                .orElseThrow(() -> new NotFoundException("User not found with email: " + reporterEmail));

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new NotFoundException("Business not found with ID: " + businessId));

        if (business.getOwner().getId().equals(reporter.getId())) {
            throw new IllegalArgumentException("You cannot report your own business listing.");
        }

        if (reportRepository.existsByReporterIdAndBusinessIdAndStatus(
                reporter.getId(), businessId, ListingReport.Status.OPEN)) {
            throw new IllegalArgumentException("You already have an open report pending review for this business.");
        }

        ListingReport report = new ListingReport();
        report.setReporter(reporter);
        report.setBusiness(business);
        report.setReason(request.reason().trim());
        report.setDescription(request.description() != null ? request.description().trim() : null);

        ListingReport saved = reportRepository.saveAndFlush(report);
        return toReportResponse(saved);
    }

    /**
     * Lists reports filed by the currently authenticated user.
     */
    @Transactional(readOnly = true)
    public List<ListingReportResponse> getMyReports(String reporterEmail) {
        User reporter = userRepository.findByEmail(reporterEmail)
                .orElseThrow(() -> new NotFoundException("User not found with email: " + reporterEmail));

        return reportRepository.findByReporterIdWithDetails(reporter.getId())
                .stream()
                .map(this::toReportResponse)
                .toList();
    }

    /**
     * Lists all listing reports (optionally filtered by status) for admin review.
     */
    @Transactional(readOnly = true)
    public List<ListingReportResponse> getAllReports(ListingReport.Status status) {
        return reportRepository.findAllWithDetails(status)
                .stream()
                .map(this::toReportResponse)
                .toList();
    }

    /**
     * Resolves, dismisses, or reopens a listing report, optionally suspending the reported business.
     */
    @Transactional
    public ListingReportResponse resolveReport(UUID reportId, ResolveReportRequest request, String adminEmail) {
        ListingReport report = reportRepository.findByIdWithDetails(reportId)
                .orElseThrow(() -> new NotFoundException("Report not found with ID: " + reportId));

        report.setStatus(request.status());
        report.setResolvedAt(request.status() == ListingReport.Status.OPEN ? null : Instant.now());

        Business business = report.getBusiness();
        if (request.status() == ListingReport.Status.RESOLVED && request.suspendBusiness()) {
            String reason = request.reason() != null && !request.reason().isBlank()
                    ? request.reason().trim()
                    : "Suspended following student report: " + report.getReason();
            setSuspendReason(business, reason);
            business.setVerificationStatus(Business.VerificationStatus.SUSPENDED);
            businessRepository.save(business);

            auditLogService.record(
                    adminEmail,
                    "suspend",
                    "Shop Suspended",
                    String.format("Suspended \"%s\" (%s).", business.getName(), reason),
                    business.getId()
            );
        } else {
            String actionType = switch (request.status()) {
                case RESOLVED -> "resolve";
                case DISMISSED -> "dismiss";
                case OPEN -> "reopen";
            };
            String badge = switch (request.status()) {
                case RESOLVED -> "Report Resolved";
                case DISMISSED -> "Report Dismissed";
                case OPEN -> "Report Reopened";
            };
            auditLogService.record(
                    adminEmail,
                    actionType,
                    badge,
                    String.format("Marked report (%s) on \"%s\" as %s.", report.getReason(), business.getName(), request.status().name()),
                    report.getId()
            );
        }

        ListingReport saved = reportRepository.saveAndFlush(report);
        return toReportResponse(saved);
    }

    /**
     * Directly updates a business listing's verification status (PENDING, VERIFIED, SUSPENDED).
     */
    @Transactional
    public BusinessResponse updateBusinessVerification(
            UUID businessId,
            Business.VerificationStatus verificationStatus,
            String reason,
            String adminEmail
    ) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new NotFoundException("Business not found with ID: " + businessId));

        Business.VerificationStatus previous = business.getVerificationStatus();
        business.setVerificationStatus(verificationStatus);

        if (verificationStatus == Business.VerificationStatus.SUSPENDED) {
            String suspendReason = reason != null && !reason.isBlank()
                    ? reason.trim()
                    : "Suspended by platform moderator";
            setSuspendReason(business, suspendReason);
            auditLogService.record(
                    adminEmail,
                    "suspend",
                    "Shop Suspended",
                    String.format("Suspended \"%s\" (%s).", business.getName(), suspendReason),
                    business.getId()
            );
        } else {
            clearSuspendReason(business);
            if (verificationStatus == Business.VerificationStatus.VERIFIED) {
                boolean wasSuspended = previous == Business.VerificationStatus.SUSPENDED;
                auditLogService.record(
                        adminEmail,
                        wasSuspended ? "reinstate" : "verify",
                        wasSuspended ? "Shop Reinstated" : "Shop Verified",
                        wasSuspended
                                ? String.format("Reinstated \"%s\" back to Verified status.", business.getName())
                                : String.format("Verified \"%s\" — badge active for students.", business.getName()),
                        business.getId()
                );
            }
        }

        Business saved = businessRepository.saveAndFlush(business);
        return businessService.toBusinessResponse(saved);
    }

    private void setSuspendReason(Business business, String reason) {
        Map<String, Object> metadata = business.getMetadata() != null
                ? new HashMap<>(business.getMetadata())
                : new HashMap<>();
        metadata.put("suspendReason", reason);
        business.setMetadata(metadata);
    }

    private void clearSuspendReason(Business business) {
        if (business.getMetadata() == null || !business.getMetadata().containsKey("suspendReason")) {
            return;
        }
        Map<String, Object> metadata = new HashMap<>(business.getMetadata());
        metadata.remove("suspendReason");
        business.setMetadata(metadata);
    }

    private ListingReportResponse toReportResponse(ListingReport r) {
        return new ListingReportResponse(
                r.getId(),
                r.getBusiness().getId(),
                r.getBusiness().getName(),
                r.getBusiness().getVerificationStatus().name(),
                r.getReporter().getId(),
                r.getReporter().getName(),
                r.getReporter().getEmail(),
                r.getReason(),
                r.getDescription(),
                r.getStatus().name(),
                r.getCreatedAt(),
                r.getResolvedAt()
        );
    }
}
