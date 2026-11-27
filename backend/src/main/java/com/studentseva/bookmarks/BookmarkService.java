package com.studentseva.bookmarks;

import com.studentseva.businesses.Business;
import com.studentseva.businesses.BusinessRepository;
import com.studentseva.common.exceptions.NotFoundException;
import com.studentseva.users.User;
import com.studentseva.users.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class BookmarkService {

    public record BookmarkStatusResponse(UUID businessId, boolean saved) {}

    public record BookmarkedBusinessResponse(
            UUID businessId,
            String businessName,
            String category,
            String businessType,
            String address,
            String phone,
            String whatsapp,
            String status,
            Instant savedAt
    ) {}

    private final BookmarkRepository bookmarkRepository;
    private final BusinessRepository businessRepository;
    private final UserRepository userRepository;

    public BookmarkService(
            BookmarkRepository bookmarkRepository,
            BusinessRepository businessRepository,
            UserRepository userRepository
    ) {
        this.bookmarkRepository = bookmarkRepository;
        this.businessRepository = businessRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public BookmarkStatusResponse saveBookmark(UUID businessId, String userEmail) {
        User user = getUserByEmail(userEmail);
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new NotFoundException("Business not found with ID: " + businessId));

        if (!bookmarkRepository.existsByUserIdAndBusinessId(user.getId(), businessId)) {
            Bookmark bm = new Bookmark();
            bm.setUser(user);
            bm.setBusiness(business);
            bookmarkRepository.saveAndFlush(bm);
        }
        return new BookmarkStatusResponse(businessId, true);
    }

    @Transactional
    public BookmarkStatusResponse removeBookmark(UUID businessId, String userEmail) {
        User user = getUserByEmail(userEmail);
        if (!businessRepository.existsById(businessId)) {
            throw new NotFoundException("Business not found with ID: " + businessId);
        }
        bookmarkRepository.deleteByUserIdAndBusinessId(user.getId(), businessId);
        return new BookmarkStatusResponse(businessId, false);
    }

    @Transactional(readOnly = true)
    public List<BookmarkedBusinessResponse> getMyBookmarks(String userEmail) {
        User user = getUserByEmail(userEmail);
        return bookmarkRepository.findByUserIdWithBusinessOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(bm -> {
                    Business b = bm.getBusiness();
                    return new BookmarkedBusinessResponse(
                            b.getId(),
                            b.getName(),
                            b.getCategory().name(),
                            b.getCategory().toBusinessType(),
                            b.getAddress(),
                            b.getPhone(),
                            b.getWhatsapp(),
                            b.getStatus().name(),
                            bm.getCreatedAt()
                    );
                })
                .toList();
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("User not found with email: " + email));
    }
}
