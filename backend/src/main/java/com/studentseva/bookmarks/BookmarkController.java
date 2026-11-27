package com.studentseva.bookmarks;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "Bookmarks", description = "Endpoints for saving and managing bookmarked businesses")
public class BookmarkController {

    private final BookmarkService bookmarkService;

    public BookmarkController(BookmarkService bookmarkService) {
        this.bookmarkService = bookmarkService;
    }

    @PostMapping("/businesses/{businessId}/bookmark")
    @Operation(summary = "Save a business bookmark (authenticated)")
    public ResponseEntity<BookmarkService.BookmarkStatusResponse> saveBookmark(
            @PathVariable UUID businessId,
            Authentication authentication
    ) {
        return ResponseEntity.ok(bookmarkService.saveBookmark(businessId, authentication.getName()));
    }

    @DeleteMapping("/businesses/{businessId}/bookmark")
    @Operation(summary = "Remove a business bookmark (authenticated)")
    public ResponseEntity<BookmarkService.BookmarkStatusResponse> removeBookmark(
            @PathVariable UUID businessId,
            Authentication authentication
    ) {
        return ResponseEntity.ok(bookmarkService.removeBookmark(businessId, authentication.getName()));
    }

    @GetMapping("/bookmarks/my")
    @Operation(summary = "List businesses saved by the current user (authenticated)")
    public ResponseEntity<List<BookmarkService.BookmarkedBusinessResponse>> getMyBookmarks(
            Authentication authentication
    ) {
        return ResponseEntity.ok(bookmarkService.getMyBookmarks(authentication.getName()));
    }
}
